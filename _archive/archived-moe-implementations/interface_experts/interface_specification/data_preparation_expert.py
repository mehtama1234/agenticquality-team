"""
Data Preparation Expert Agent
=============================

Analyzes guidelines to extract comprehensive data preparation requirements including:
- Data cleaning and validation
- Preprocessing and transformation
- Feature engineering
- Normalization and standardization
- Data augmentation
- Anonymization and privacy
"""

from typing import Dict, Any, List, Optional
from dataclasses import dataclass
import json
import re
from datetime import datetime


class DataPreparationRequirementsForAnnotationProjects:
    """Structured data preparation requirements extracted from guidelines"""

    def __init__(self):
        self.cleaning_requirements: List[Dict[str, Any]] = []
        self.preprocessing_steps: List[Dict[str, Any]] = []
        self.transformation_rules: List[Dict[str, Any]] = []
        self.normalization_requirements: Dict[str, Any] = {}
        self.feature_engineering: List[Dict[str, Any]] = []
        self.data_augmentation: Dict[str, Any] = {}
        self.anonymization_requirements: Dict[str, Any] = {}
        self.validation_criteria: List[Dict[str, Any]] = []
        self.quality_thresholds: Dict[str, Any] = {}
        self.data_splits: Dict[str, Any] = {}

    def to_dict(self) -> Dict[str, Any]:
        return {
            "cleaning_requirements": self.cleaning_requirements,
            "preprocessing_steps": self.preprocessing_steps,
            "transformation_rules": self.transformation_rules,
            "normalization_requirements": self.normalization_requirements,
            "feature_engineering": self.feature_engineering,
            "data_augmentation": self.data_augmentation,
            "anonymization_requirements": self.anonymization_requirements,
            "validation_criteria": self.validation_criteria,
            "quality_thresholds": self.quality_thresholds,
            "data_splits": self.data_splits
        }


class DataPreparationExpertForGuidelineAnalysis:
    """
    Expert agent that analyzes guidelines to extract comprehensive data preparation requirements.

    Identifies cleaning, preprocessing, transformation, and quality requirements
    for annotation projects.
    """

    def __init__(self):
        self.agent_id = "data_preparation_expert"
        self.name = "Data Preparation Expert for Annotation Projects"
        self.description = "Analyzes guidelines to extract data preparation, cleaning, and transformation requirements"
        self.version = "1.0.0"

        # Domain expertise patterns
        self.cleaning_patterns = [
            r"(?i)(clean|cleanse|sanitize|scrub)\s+(?:the\s+)?([^.]+)",
            r"(?i)(remove|delete|eliminate|exclude)\s+([^.]+)",
            r"(?i)(missing|null|empty|blank)\s+(?:values?|data|fields?)",
            r"(?i)(duplicate|redundant|repeated)\s+(?:records?|data|entries)",
            r"(?i)(outlier|anomaly|anomalous|suspicious)\s+(?:data|values?|records?)",
            r"(?i)(invalid|incorrect|corrupted|malformed)\s+(?:data|values?|records?)"
        ]

        self.preprocessing_patterns = [
            r"(?i)(preprocess|pre-process|prepare)\s+([^.]+)",
            r"(?i)(resize|rescale|crop|adjust)\s+(?:images?|videos?|data)",
            r"(?i)(tokenize|segment|split|chunk)\s+(?:text|documents?|data)",
            r"(?i)(encode|decode|convert)\s+([^.]+)",
            r"(?i)(filter|subset|sample)\s+([^.]+)"
        ]

        self.transformation_patterns = [
            r"(?i)(transform|convert|change|modify)\s+([^.]+?)(?:\s+to\s+([^.]+))?",
            r"(?i)(normalize|standardize|scale)\s+([^.]+)",
            r"(?i)(aggregate|combine|merge|join)\s+([^.]+)",
            r"(?i)(pivot|transpose|reshape|restructure)\s+([^.]+)",
            r"(?i)(extract|derive|compute|calculate)\s+([^.]+)"
        ]

        self.anonymization_patterns = [
            r"(?i)(anonymize|de-identify|redact|mask)\s+([^.]+)",
            r"(?i)(PII|personal\s+information|sensitive\s+data)",
            r"(?i)(HIPAA|GDPR|privacy)\s+(?:compliance|requirement)",
            r"(?i)(encrypt|hash|obfuscate)\s+([^.]+)",
            r"(?i)(remove|strip|delete)\s+(?:names?|identifiers?|SSN|email)"
        ]

        self.augmentation_patterns = [
            r"(?i)(augment|enhance|enrich|expand)\s+(?:data|dataset)",
            r"(?i)(synthetic|artificial|generated)\s+(?:data|samples)",
            r"(?i)(rotate|flip|mirror|translate)\s+(?:images?|data)",
            r"(?i)(noise|jitter|perturbation|variation)",
            r"(?i)(oversample|undersample|balance|rebalance)"
        ]

        self.quality_patterns = [
            r"(?i)(\d+)%?\s+(?:quality|accuracy|completeness|threshold)",
            r"(?i)(minimum|maximum|at\s+least|no\s+more\s+than)\s+(\d+)",
            r"(?i)(quality\s+(?:check|validation|assurance|control))",
            r"(?i)(validate|verify|ensure|confirm)\s+([^.]+)",
            r"(?i)(threshold|criteria|standard|requirement)\s+(?:of|for)?\s*([^.]+)"
        ]

    def get_capabilities(self) -> List[str]:
        """Get the capabilities of this expert agent"""
        return [
            "cleaning_requirement_extraction",
            "preprocessing_analysis",
            "transformation_mapping",
            "normalization_detection",
            "feature_engineering_identification",
            "augmentation_analysis",
            "anonymization_requirement_extraction",
            "quality_threshold_detection"
        ]

    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process guidelines to extract data preparation requirements.

        Args:
            input_data: Dictionary containing guideline_content and optional project_context

        Returns:
            Dictionary with extracted data preparation requirements
        """
        try:
            guideline_content = input_data.get("guideline_content", "")
            project_context = input_data.get("project_context", {})

            if not guideline_content:
                raise ValueError("guideline_content is required")

            # Extract data preparation requirements
            requirements = await self._extract_preparation_requirements(
                guideline_content, project_context
            )

            # Calculate confidence score
            confidence_score = self._calculate_confidence_score(requirements, guideline_content)

            # Generate extraction metadata
            extraction_metadata = self._generate_extraction_metadata(
                guideline_content, requirements
            )

            return {
                "data_preparation_requirements": requirements.to_dict(),
                "confidence_score": confidence_score,
                "extraction_metadata": extraction_metadata,
                "processing_timestamp": datetime.utcnow().isoformat(),
                "agent_id": self.agent_id,
                "agent_version": self.version
            }

        except Exception as e:
            return {
                "error": f"Data preparation analysis failed: {str(e)}",
                "data_preparation_requirements": {},
                "confidence_score": 0.0,
                "extraction_metadata": {"error": str(e)},
                "processing_timestamp": datetime.utcnow().isoformat(),
                "agent_id": self.agent_id
            }

    async def _extract_preparation_requirements(
        self,
        guideline_content: str,
        project_context: Dict[str, Any]
    ) -> DataPreparationRequirementsForAnnotationProjects:
        """Extract comprehensive data preparation requirements from guidelines"""

        requirements = DataPreparationRequirementsForAnnotationProjects()

        # Extract cleaning requirements
        requirements.cleaning_requirements = self._extract_cleaning_requirements(guideline_content)

        # Extract preprocessing steps
        requirements.preprocessing_steps = self._extract_preprocessing_steps(guideline_content)

        # Extract transformation rules
        requirements.transformation_rules = self._extract_transformation_rules(guideline_content)

        # Extract normalization requirements
        requirements.normalization_requirements = self._extract_normalization(guideline_content)

        # Extract feature engineering
        requirements.feature_engineering = self._extract_feature_engineering(guideline_content)

        # Extract data augmentation
        requirements.data_augmentation = self._extract_augmentation(guideline_content)

        # Extract anonymization requirements
        requirements.anonymization_requirements = self._extract_anonymization(guideline_content)

        # Extract validation criteria
        requirements.validation_criteria = self._extract_validation_criteria(guideline_content)

        # Extract quality thresholds
        requirements.quality_thresholds = self._extract_quality_thresholds(guideline_content)

        # Extract data splits
        requirements.data_splits = self._extract_data_splits(guideline_content)

        return requirements

    def _extract_cleaning_requirements(self, content: str) -> List[Dict[str, Any]]:
        """Extract data cleaning requirements"""
        cleaning_reqs = []

        for pattern in self.cleaning_patterns:
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                cleaning_text = match.group(0)
                requirement = {
                    "type": self._classify_cleaning_type(cleaning_text),
                    "description": cleaning_text.strip(),
                    "action": self._determine_cleaning_action(cleaning_text),
                    "target": self._extract_cleaning_target(cleaning_text)
                }
                cleaning_reqs.append(requirement)

        # Check for specific cleaning keywords
        content_lower = content.lower()
        if "missing" in content_lower or "null" in content_lower:
            cleaning_reqs.append({
                "type": "missing_values",
                "description": "Handle missing or null values",
                "action": "fill_or_remove",
                "target": "missing_data"
            })

        if "duplicate" in content_lower:
            cleaning_reqs.append({
                "type": "duplicates",
                "description": "Remove duplicate records",
                "action": "remove",
                "target": "duplicate_records"
            })

        if "outlier" in content_lower:
            cleaning_reqs.append({
                "type": "outliers",
                "description": "Handle outliers",
                "action": "detect_and_handle",
                "target": "outlier_values"
            })

        return self._deduplicate_requirements(cleaning_reqs)

    def _extract_preprocessing_steps(self, content: str) -> List[Dict[str, Any]]:
        """Extract preprocessing steps"""
        steps = []

        for pattern in self.preprocessing_patterns:
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                step_text = match.group(0)
                step = {
                    "type": self._classify_preprocessing_type(step_text),
                    "description": step_text.strip(),
                    "order": len(steps) + 1,
                    "parameters": self._extract_preprocessing_params(step_text)
                }
                steps.append(step)

        # Check for domain-specific preprocessing
        content_lower = content.lower()
        if "image" in content_lower:
            if "resize" in content_lower:
                steps.append({
                    "type": "image_resize",
                    "description": "Resize images to standard dimensions",
                    "order": len(steps) + 1,
                    "parameters": self._extract_image_dimensions(content)
                })

        if "text" in content_lower:
            if "tokeniz" in content_lower:
                steps.append({
                    "type": "text_tokenization",
                    "description": "Tokenize text data",
                    "order": len(steps) + 1,
                    "parameters": {}
                })

        return steps

    def _extract_transformation_rules(self, content: str) -> List[Dict[str, Any]]:
        """Extract data transformation rules"""
        rules = []

        for pattern in self.transformation_patterns:
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                transform_text = match.group(0)
                rule = {
                    "type": self._classify_transformation_type(transform_text),
                    "description": transform_text.strip(),
                    "source_format": self._extract_source_format(transform_text),
                    "target_format": self._extract_target_format(transform_text),
                    "complexity": self._estimate_complexity(transform_text)
                }
                rules.append(rule)

        return rules

    def _extract_normalization(self, content: str) -> Dict[str, Any]:
        """Extract normalization requirements"""
        normalization = {
            "required": False,
            "type": "none",
            "method": None,
            "range": None,
            "fields": []
        }

        content_lower = content.lower()

        # Check for normalization keywords
        if "normaliz" in content_lower or "standardiz" in content_lower:
            normalization["required"] = True

            # Determine normalization type
            if "min-max" in content_lower or "0-1" in content_lower or "zero-one" in content_lower:
                normalization["type"] = "min_max"
                normalization["range"] = [0, 1]
            elif "z-score" in content_lower or "standard deviation" in content_lower:
                normalization["type"] = "z_score"
            elif "unit" in content_lower:
                normalization["type"] = "unit_norm"
            else:
                normalization["type"] = "standard"

            # Extract fields to normalize
            field_pattern = r"(?i)normaliz\w*\s+(?:the\s+)?([^.]+?)(?:\s+field|\s+column|\s+feature)"
            field_matches = re.finditer(field_pattern, content)
            for match in field_matches:
                normalization["fields"].append(match.group(1).strip())

        return normalization

    def _extract_feature_engineering(self, content: str) -> List[Dict[str, Any]]:
        """Extract feature engineering requirements"""
        features = []

        feature_patterns = [
            r"(?i)(extract|derive|compute|create)\s+(?:new\s+)?(?:feature|attribute|variable)(?:s)?\s+([^.]+)",
            r"(?i)(combine|merge|concatenate)\s+([^.]+?)\s+(?:to\s+create|into)",
            r"(?i)(one-hot|dummy|binary)\s+(?:encoding|variables?)",
            r"(?i)(embedding|vectorization|representation)\s+(?:of|for)?\s+([^.]+)"
        ]

        for pattern in feature_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                feature_text = match.group(0)
                feature = {
                    "type": self._classify_feature_type(feature_text),
                    "description": feature_text.strip(),
                    "source_features": self._extract_source_features(feature_text),
                    "technique": self._determine_feature_technique(feature_text)
                }
                features.append(feature)

        return features

    def _extract_augmentation(self, content: str) -> Dict[str, Any]:
        """Extract data augmentation requirements"""
        augmentation = {
            "required": False,
            "techniques": [],
            "target_increase": None,
            "balance_classes": False,
            "preserve_distribution": True
        }

        content_lower = content.lower()

        if "augment" in content_lower or "synthetic" in content_lower:
            augmentation["required"] = True

            for pattern in self.augmentation_patterns:
                matches = re.finditer(pattern, content)
                for match in matches:
                    aug_text = match.group(0).lower()

                    if "rotate" in aug_text:
                        augmentation["techniques"].append("rotation")
                    if "flip" in aug_text or "mirror" in aug_text:
                        augmentation["techniques"].append("flipping")
                    if "noise" in aug_text:
                        augmentation["techniques"].append("noise_injection")
                    if "synthetic" in aug_text:
                        augmentation["techniques"].append("synthetic_generation")
                    if "oversample" in aug_text or "undersample" in aug_text:
                        augmentation["techniques"].append("resampling")

            # Check for balance requirements
            if "balance" in content_lower or "imbalance" in content_lower:
                augmentation["balance_classes"] = True

            # Extract target increase
            increase_pattern = r"(?i)increase\s+(?:by|to)\s+(\d+)%?"
            increase_match = re.search(increase_pattern, content)
            if increase_match:
                augmentation["target_increase"] = increase_match.group(1) + "%"

        return augmentation

    def _extract_anonymization(self, content: str) -> Dict[str, Any]:
        """Extract anonymization and privacy requirements"""
        anonymization = {
            "required": False,
            "compliance": [],
            "fields_to_anonymize": [],
            "techniques": [],
            "retention_policy": None
        }

        for pattern in self.anonymization_patterns:
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                anonymization["required"] = True
                anon_text = match.group(0).lower()

                # Extract compliance requirements
                if "hipaa" in anon_text:
                    anonymization["compliance"].append("HIPAA")
                if "gdpr" in anon_text:
                    anonymization["compliance"].append("GDPR")

                # Extract techniques
                if "anonymize" in anon_text or "de-identify" in anon_text:
                    anonymization["techniques"].append("anonymization")
                if "redact" in anon_text:
                    anonymization["techniques"].append("redaction")
                if "mask" in anon_text:
                    anonymization["techniques"].append("masking")
                if "encrypt" in anon_text:
                    anonymization["techniques"].append("encryption")
                if "hash" in anon_text:
                    anonymization["techniques"].append("hashing")

        # Extract specific fields to anonymize
        field_pattern = r"(?i)(?:anonymize|redact|mask|remove)\s+(?:all\s+)?([^.]+?)(?:\s+field|\s+data|\s+information)"
        field_matches = re.finditer(field_pattern, content)
        for match in field_matches:
            field = match.group(1).strip()
            if "name" in field.lower():
                anonymization["fields_to_anonymize"].append("names")
            if "ssn" in field.lower() or "social" in field.lower():
                anonymization["fields_to_anonymize"].append("SSN")
            if "email" in field.lower():
                anonymization["fields_to_anonymize"].append("email")
            if "phone" in field.lower():
                anonymization["fields_to_anonymize"].append("phone")
            if "address" in field.lower():
                anonymization["fields_to_anonymize"].append("address")

        return anonymization

    def _extract_validation_criteria(self, content: str) -> List[Dict[str, Any]]:
        """Extract validation criteria"""
        criteria = []

        validation_patterns = [
            r"(?i)(validate|verify|check|ensure)\s+(?:that\s+)?([^.]+)",
            r"(?i)(must|should|required\s+to)\s+(?:be|have|contain)\s+([^.]+)",
            r"(?i)(criteria|requirement|condition)(?:s)?\s*(?::|are|include)?\s*([^.]+)"
        ]

        for pattern in validation_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                validation_text = match.group(0)
                criterion = {
                    "type": self._classify_validation_type(validation_text),
                    "description": validation_text.strip(),
                    "severity": self._determine_severity(validation_text),
                    "automated": True
                }
                criteria.append(criterion)

        return criteria

    def _extract_quality_thresholds(self, content: str) -> Dict[str, Any]:
        """Extract quality thresholds and requirements"""
        thresholds = {
            "minimum_quality": None,
            "accuracy_threshold": None,
            "completeness_threshold": None,
            "consistency_threshold": None,
            "rejection_criteria": []
        }

        for pattern in self.quality_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                quality_text = match.group(0).lower()

                # Extract percentage thresholds
                percentage_match = re.search(r"(\d+)%", quality_text)
                if percentage_match:
                    value = int(percentage_match.group(1)) / 100.0

                    if "accuracy" in quality_text:
                        thresholds["accuracy_threshold"] = value
                    elif "completeness" in quality_text:
                        thresholds["completeness_threshold"] = value
                    elif "consistency" in quality_text:
                        thresholds["consistency_threshold"] = value
                    elif "quality" in quality_text:
                        thresholds["minimum_quality"] = value

        # Extract rejection criteria
        rejection_pattern = r"(?i)(?:reject|fail|invalid)\s+(?:if|when)\s+([^.]+)"
        rejection_matches = re.finditer(rejection_pattern, content)
        for match in rejection_matches:
            thresholds["rejection_criteria"].append(match.group(1).strip())

        return thresholds

    def _extract_data_splits(self, content: str) -> Dict[str, Any]:
        """Extract data split requirements (train/test/validation)"""
        splits = {
            "train_percentage": 70,
            "test_percentage": 20,
            "validation_percentage": 10,
            "stratified": False,
            "random_seed": None
        }

        # Look for split percentages
        split_pattern = r"(?i)(\d+)%?\s+(?:for\s+)?(?:training|train|test|validation|val)"
        split_matches = re.finditer(split_pattern, content)
        for match in split_matches:
            percentage = int(match.group(1))
            split_text = match.group(0).lower()

            if "train" in split_text:
                splits["train_percentage"] = percentage
            elif "test" in split_text:
                splits["test_percentage"] = percentage
            elif "validat" in split_text or "val" in split_text:
                splits["validation_percentage"] = percentage

        # Check for stratified splitting
        if "stratified" in content.lower() or "balanced split" in content.lower():
            splits["stratified"] = True

        # Check for random seed
        seed_pattern = r"(?i)(?:random\s+)?seed\s*(?:=|:)?\s*(\d+)"
        seed_match = re.search(seed_pattern, content)
        if seed_match:
            splits["random_seed"] = int(seed_match.group(1))

        return splits

    def _classify_cleaning_type(self, text: str) -> str:
        """Classify the type of data cleaning"""
        text_lower = text.lower()

        if "missing" in text_lower or "null" in text_lower:
            return "missing_values"
        elif "duplicate" in text_lower:
            return "duplicates"
        elif "outlier" in text_lower or "anomaly" in text_lower:
            return "outliers"
        elif "invalid" in text_lower or "corrupt" in text_lower:
            return "invalid_data"
        elif "format" in text_lower:
            return "format_issues"
        else:
            return "general_cleaning"

    def _determine_cleaning_action(self, text: str) -> str:
        """Determine the cleaning action to take"""
        text_lower = text.lower()

        if "remove" in text_lower or "delete" in text_lower:
            return "remove"
        elif "fill" in text_lower or "impute" in text_lower:
            return "impute"
        elif "correct" in text_lower or "fix" in text_lower:
            return "correct"
        elif "flag" in text_lower or "mark" in text_lower:
            return "flag"
        else:
            return "handle"

    def _extract_cleaning_target(self, text: str) -> str:
        """Extract what needs to be cleaned"""
        # Simple extraction of the object of cleaning
        target_pattern = r"(?i)(?:clean|remove|delete|fix)\s+(?:the\s+)?([^.]+)"
        match = re.search(target_pattern, text)
        if match:
            return match.group(1).strip()
        return "data"

    def _classify_preprocessing_type(self, text: str) -> str:
        """Classify the type of preprocessing"""
        text_lower = text.lower()

        if "resize" in text_lower or "rescale" in text_lower:
            return "resizing"
        elif "tokeniz" in text_lower:
            return "tokenization"
        elif "encode" in text_lower:
            return "encoding"
        elif "filter" in text_lower:
            return "filtering"
        elif "segment" in text_lower:
            return "segmentation"
        else:
            return "general_preprocessing"

    def _extract_preprocessing_params(self, text: str) -> Dict[str, Any]:
        """Extract preprocessing parameters"""
        params = {}

        # Extract dimensions for image processing
        dim_pattern = r"(\d+)\s*x\s*(\d+)"
        dim_match = re.search(dim_pattern, text)
        if dim_match:
            params["width"] = int(dim_match.group(1))
            params["height"] = int(dim_match.group(2))

        # Extract percentage values
        percent_pattern = r"(\d+)%"
        percent_match = re.search(percent_pattern, text)
        if percent_match:
            params["percentage"] = int(percent_match.group(1))

        return params

    def _extract_image_dimensions(self, content: str) -> Dict[str, Any]:
        """Extract image dimensions from content"""
        dimensions = {}

        dim_pattern = r"(?i)(\d+)\s*x\s*(\d+)\s*(?:pixels?|px)?"
        dim_match = re.search(dim_pattern, content)
        if dim_match:
            dimensions["width"] = int(dim_match.group(1))
            dimensions["height"] = int(dim_match.group(2))

        return dimensions

    def _classify_transformation_type(self, text: str) -> str:
        """Classify the type of transformation"""
        text_lower = text.lower()

        if "normalize" in text_lower or "standardize" in text_lower:
            return "normalization"
        elif "aggregate" in text_lower or "combine" in text_lower:
            return "aggregation"
        elif "pivot" in text_lower or "transpose" in text_lower:
            return "restructuring"
        elif "extract" in text_lower or "derive" in text_lower:
            return "feature_extraction"
        else:
            return "general_transformation"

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

    def _classify_feature_type(self, text: str) -> str:
        """Classify the type of feature engineering"""
        text_lower = text.lower()

        if "one-hot" in text_lower or "dummy" in text_lower:
            return "categorical_encoding"
        elif "embedding" in text_lower or "vector" in text_lower:
            return "embedding"
        elif "combine" in text_lower or "merge" in text_lower:
            return "feature_combination"
        elif "extract" in text_lower:
            return "feature_extraction"
        else:
            return "derived_feature"

    def _extract_source_features(self, text: str) -> List[str]:
        """Extract source features for feature engineering"""
        features = []

        # Look for field names in quotes
        quoted_fields = re.findall(r"['\"]([^'\"]+)['\"]", text)
        features.extend(quoted_fields)

        # Look for "and" separated lists
        and_pattern = r"(?i)(\w+)\s+and\s+(\w+)"
        and_matches = re.finditer(and_pattern, text)
        for match in and_matches:
            features.append(match.group(1))
            features.append(match.group(2))

        return list(set(features))

    def _determine_feature_technique(self, text: str) -> str:
        """Determine the feature engineering technique"""
        text_lower = text.lower()

        if "pca" in text_lower:
            return "PCA"
        elif "one-hot" in text_lower:
            return "one_hot_encoding"
        elif "embedding" in text_lower:
            return "embedding"
        elif "polynomial" in text_lower:
            return "polynomial_features"
        elif "interaction" in text_lower:
            return "interaction_features"
        else:
            return "custom"

    def _classify_validation_type(self, text: str) -> str:
        """Classify the type of validation"""
        text_lower = text.lower()

        if "format" in text_lower:
            return "format_validation"
        elif "range" in text_lower or "between" in text_lower:
            return "range_validation"
        elif "complete" in text_lower:
            return "completeness_validation"
        elif "unique" in text_lower:
            return "uniqueness_validation"
        else:
            return "general_validation"

    def _determine_severity(self, text: str) -> str:
        """Determine the severity level"""
        text_lower = text.lower()

        if any(word in text_lower for word in ["critical", "must", "required", "mandatory"]):
            return "critical"
        elif any(word in text_lower for word in ["should", "recommended", "important"]):
            return "warning"
        else:
            return "info"

    def _deduplicate_requirements(self, requirements: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Remove duplicate requirements"""
        seen = set()
        unique_reqs = []

        for req in requirements:
            req_key = (req.get("type"), req.get("action", ""))
            if req_key not in seen:
                seen.add(req_key)
                unique_reqs.append(req)

        return unique_reqs

    def _calculate_confidence_score(
        self,
        requirements: DataPreparationRequirementsForAnnotationProjects,
        content: str
    ) -> float:
        """Calculate confidence score based on extraction completeness"""

        # Weight different components
        weights = {
            "cleaning": 0.20,
            "preprocessing": 0.15,
            "transformation": 0.15,
            "normalization": 0.10,
            "anonymization": 0.15,
            "quality": 0.15,
            "validation": 0.10
        }

        score = 0.0

        # Calculate scores for each component
        if requirements.cleaning_requirements:
            score += weights["cleaning"]

        if requirements.preprocessing_steps:
            score += weights["preprocessing"]

        if requirements.transformation_rules:
            score += weights["transformation"]

        if requirements.normalization_requirements.get("required"):
            score += weights["normalization"]

        if requirements.anonymization_requirements.get("required"):
            score += weights["anonymization"]

        if requirements.quality_thresholds.get("minimum_quality") is not None:
            score += weights["quality"]

        if requirements.validation_criteria:
            score += weights["validation"]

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
        requirements: DataPreparationRequirementsForAnnotationProjects
    ) -> Dict[str, Any]:
        """Generate metadata about the extraction process"""

        return {
            "content_length": len(content),
            "extraction_timestamp": datetime.utcnow().isoformat(),
            "cleaning_requirements_found": len(requirements.cleaning_requirements),
            "preprocessing_steps_found": len(requirements.preprocessing_steps),
            "transformation_rules_found": len(requirements.transformation_rules),
            "normalization_required": requirements.normalization_requirements.get("required", False),
            "augmentation_required": requirements.data_augmentation.get("required", False),
            "anonymization_required": requirements.anonymization_requirements.get("required", False),
            "validation_criteria_found": len(requirements.validation_criteria),
            "quality_thresholds_defined": requirements.quality_thresholds.get("minimum_quality") is not None
        }