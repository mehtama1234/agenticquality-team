"""
WSI Person Finder for Digital Pathology
=======================================
Routes gigapixel pathology images to appropriate pathologists based on
tissue type, stain, complexity, and subspecialty requirements.
"""
from typing import Dict, List, Any, Optional, Tuple
import logging
from datetime import datetime, timezone
from dataclasses import dataclass
from enum import Enum
import numpy as np

from ..config import (
    DigitalPathologyConfig,
    StainType,
    TissueType,
    AnnotationLevel,
    PathologistCredential
)

logger = logging.getLogger(__name__)

@dataclass
class WSIMetadata:
    """Whole Slide Image metadata"""
    slide_id: str
    case_id: str
    tissue_type: TissueType
    stain_type: StainType

    # Image properties
    width_pixels: int
    height_pixels: int
    file_size_gb: float
    pyramid_levels: int
    magnification_levels: List[int]

    # Clinical context
    specimen_type: str  # biopsy, resection, frozen section
    clinical_history: str
    provisional_diagnosis: Optional[str]
    urgent: bool
    frozen_section: bool
    consultation_case: bool

    # Technical quality
    scan_quality: float  # 0-1 score
    focus_quality: float
    tissue_coverage: float  # Percentage of slide with tissue
    artifacts: List[str]  # bubbles, folds, etc.

@dataclass
class PathologistProfile:
    """Digital pathology annotator profile"""
    pathologist_id: str
    credentials: PathologistCredential
    board_certifications: List[str]
    subspecialties: List[str]
    years_experience: int

    # Performance metrics
    cases_signed_out: int
    turnaround_time_hours: float
    amendment_rate: float  # How often they need to correct
    concordance_rate: float  # Agreement with consensus

    # Specific expertise
    tissue_expertise: Dict[TissueType, float]  # 0-1 proficiency
    stain_expertise: Dict[StainType, float]
    ihc_quantification_certified: bool

    # Digital pathology specific
    wsi_experience_years: int
    annotations_completed: int
    cell_counting_accuracy: float

    # Availability
    current_case_load: int
    max_daily_cases: int
    available_for_frozen: bool
    available_for_urgent: bool

    # Cost
    cost_per_case: float

class WSIPersonFinder:
    """
    Finds appropriate pathologists for WSI annotation.
    Handles subspecialty matching, workload, and triage.
    """

    def __init__(self):
        self.config = DigitalPathologyConfig()
        self.tile_analyzer = TileComplexityAnalyzer()

    def assess_wsi_complexity(self, wsi_metadata: WSIMetadata,
                             ai_prescreening: Optional[Dict] = None) -> Dict[str, Any]:
        """
        Assess WSI complexity and annotation requirements.
        Considers tissue type, size, and AI-detected features.
        """
        complexity_score = 0
        subspecialty_required = None
        annotation_levels_needed = []

        # Size complexity (gigapixel images are harder)
        total_pixels = wsi_metadata.width_pixels * wsi_metadata.height_pixels
        if total_pixels > 10_000_000_000:  # >10 gigapixels
            complexity_score += 3
        elif total_pixels > 5_000_000_000:  # >5 gigapixels
            complexity_score += 2

        # Tissue type complexity
        tissue_complexity = {
            TissueType.BRAIN: 5,  # Highly specialized
            TissueType.BONE_MARROW: 5,
            TissueType.LYMPH_NODE: 4,
            TissueType.LIVER: 3,
            TissueType.PROSTATE: 3,
            TissueType.BREAST: 2,
            TissueType.SKIN: 2,
            TissueType.COLON: 1
        }
        complexity_score += tissue_complexity.get(wsi_metadata.tissue_type, 2)

        # Subspecialty requirements
        subspecialty_required = self.config.get_subspecialty_requirements(
            wsi_metadata.tissue_type
        )

        # Stain complexity
        if wsi_metadata.stain_type in [StainType.IF_MULTIPLEX]:
            complexity_score += 3  # Immunofluorescence is complex
            annotation_levels_needed.append(AnnotationLevel.SUBCELLULAR)
        elif wsi_metadata.stain_type in [StainType.IHC_KI67, StainType.IHC_PD_L1]:
            complexity_score += 2  # Requires quantification
            annotation_levels_needed.extend([AnnotationLevel.CELL, AnnotationLevel.NUCLEUS])
        else:
            annotation_levels_needed.append(AnnotationLevel.REGION)

        # AI prescreening results
        if ai_prescreening:
            # High tumor percentage increases complexity
            if ai_prescreening.get("tumor_percentage", 0) > 50:
                complexity_score += 2

            # Multiple distinct regions
            if len(ai_prescreening.get("detected_regions", [])) > 5:
                complexity_score += 1

            # Detected mitoses (need careful review)
            if ai_prescreening.get("mitoses_detected", 0) > 10:
                complexity_score += 2
                annotation_levels_needed.append(AnnotationLevel.CELL)

            # Margin involvement (critical for surgery)
            if ai_prescreening.get("margin_proximity_mm", float('inf')) < 1:
                complexity_score += 3

        # Urgency
        if wsi_metadata.frozen_section:
            complexity_score += 5  # Intraoperative, time critical
        elif wsi_metadata.urgent:
            complexity_score += 2

        # Consultation cases are typically complex
        if wsi_metadata.consultation_case:
            complexity_score += 3

        # Quality issues increase difficulty
        if wsi_metadata.scan_quality < 0.8:
            complexity_score += 1
        if wsi_metadata.focus_quality < 0.7:
            complexity_score += 2
        if len(wsi_metadata.artifacts) > 2:
            complexity_score += 1

        # Determine quantification needs
        quantification_needed = None
        if wsi_metadata.stain_type == StainType.IHC_KI67:
            quantification_needed = "ki67_percentage"
        elif wsi_metadata.stain_type == StainType.IHC_PD_L1:
            quantification_needed = "tps_score"
        elif wsi_metadata.stain_type == StainType.H_AND_E:
            if wsi_metadata.tissue_type == TissueType.BREAST:
                quantification_needed = "mitotic_count"

        # Calculate estimated annotation time
        estimated_time = self._estimate_annotation_time(
            wsi_metadata,
            annotation_levels_needed,
            quantification_needed,
            ai_prescreening
        )

        return {
            "complexity_score": complexity_score,
            "subspecialty_required": subspecialty_required,
            "annotation_levels": annotation_levels_needed,
            "quantification_needed": quantification_needed,
            "estimated_time_minutes": estimated_time,
            "requires_senior_pathologist": complexity_score > 8,
            "suitable_for_ai_assistance": len(annotation_levels_needed) > 1
        }

    def route_to_pathologist(self, wsi_metadata: WSIMetadata,
                           available_pathologists: List[PathologistProfile],
                           ai_prescreening: Optional[Dict] = None) -> Dict[str, Any]:
        """
        Route WSI to appropriate pathologist considering expertise and workload.
        """
        assessment = self.assess_wsi_complexity(wsi_metadata, ai_prescreening)

        # Filter qualified pathologists
        qualified = self._filter_qualified_pathologists(
            available_pathologists,
            wsi_metadata,
            assessment
        )

        if not qualified:
            if wsi_metadata.frozen_section:
                return self._escalate_frozen_section(wsi_metadata)
            else:
                return {
                    "status": "queued",
                    "reason": "no_qualified_pathologist",
                    "subspecialty_needed": assessment["subspecialty_required"],
                    "retry_in_minutes": 60
                }

        # Score and rank pathologists
        scored_pathologists = self._score_pathologists(
            qualified,
            wsi_metadata,
            assessment
        )

        # Select best pathologist
        selected_pathologist = scored_pathologists[0]

        # Determine workflow
        workflow = self._determine_workflow(
            selected_pathologist,
            wsi_metadata,
            assessment,
            ai_prescreening
        )

        return {
            "status": "routed",
            "pathologist": selected_pathologist,
            "workflow": workflow,
            "estimated_time": assessment["estimated_time_minutes"],
            "complexity_score": assessment["complexity_score"],
            "annotation_strategy": self._determine_annotation_strategy(
                wsi_metadata,
                assessment,
                workflow
            )
        }

    def _filter_qualified_pathologists(self, pathologists: List[PathologistProfile],
                                      wsi_metadata: WSIMetadata,
                                      assessment: Dict[str, Any]) -> List[PathologistProfile]:
        """Filter pathologists by qualifications and availability"""
        qualified = []

        for pathologist in pathologists:
            # Check board certification
            if pathologist.credentials not in [
                PathologistCredential.BOARD_CERTIFIED_AP,
                PathologistCredential.BOARD_CERTIFIED_CP,
                PathologistCredential.SUBSPECIALTY_FELLOW
            ]:
                if assessment["requires_senior_pathologist"]:
                    continue  # Skip residents for complex cases

            # Check subspecialty match
            if assessment["subspecialty_required"]:
                has_subspecialty = any(
                    subspecialty in pathologist.subspecialties
                    for subspecialty in assessment["subspecialty_required"]
                )
                if not has_subspecialty and wsi_metadata.tissue_type == TissueType.BRAIN:
                    continue  # Neuropath is mandatory for brain

            # Check tissue expertise
            tissue_proficiency = pathologist.tissue_expertise.get(
                wsi_metadata.tissue_type, 0
            )
            if tissue_proficiency < 0.5 and assessment["complexity_score"] > 8:
                continue  # Not qualified for complex cases in this tissue

            # Check stain expertise
            stain_proficiency = pathologist.stain_expertise.get(
                wsi_metadata.stain_type, 0.5
            )
            if stain_proficiency < 0.3:
                continue

            # Check IHC quantification certification if needed
            if assessment["quantification_needed"]:
                if assessment["quantification_needed"] in ["ki67_percentage", "tps_score"]:
                    if not pathologist.ihc_quantification_certified:
                        continue

            # Check frozen section availability
            if wsi_metadata.frozen_section:
                if not pathologist.available_for_frozen:
                    continue

            # Check urgent availability
            if wsi_metadata.urgent:
                if not pathologist.available_for_urgent:
                    continue

            # Check workload
            if pathologist.current_case_load >= pathologist.max_daily_cases:
                continue

            # Check digital pathology experience
            if pathologist.wsi_experience_years < 1 and wsi_metadata.file_size_gb > 5:
                continue  # Large files need experienced users

            qualified.append(pathologist)

        return qualified

    def _score_pathologists(self, pathologists: List[PathologistProfile],
                          wsi_metadata: WSIMetadata,
                          assessment: Dict[str, Any]) -> List[PathologistProfile]:
        """Score pathologists based on expertise and performance"""
        scored = []

        for pathologist in pathologists:
            score = 0

            # Tissue expertise (most important)
            tissue_score = pathologist.tissue_expertise.get(
                wsi_metadata.tissue_type, 0.5
            ) * 40
            score += tissue_score

            # Subspecialty match bonus
            if assessment["subspecialty_required"]:
                if any(sub in pathologist.subspecialties
                       for sub in assessment["subspecialty_required"]):
                    score += 20

            # Experience
            score += min(pathologist.years_experience, 20)

            # Performance metrics
            score += pathologist.concordance_rate * 20
            score += (1 - pathologist.amendment_rate) * 10

            # Digital pathology experience
            score += min(pathologist.wsi_experience_years * 2, 10)

            # Cell counting accuracy (if quantification needed)
            if assessment["quantification_needed"]:
                score += pathologist.cell_counting_accuracy * 15

            # Turnaround time (prefer faster)
            if pathologist.turnaround_time_hours < 24:
                score += 5

            # Workload (prefer less loaded)
            workload_ratio = pathologist.current_case_load / pathologist.max_daily_cases
            score -= workload_ratio * 10

            # Cost consideration (slight preference for lower cost)
            cost_factor = 1 - (pathologist.cost_per_case / 500)  # Normalize to 0-1
            score += cost_factor * 5

            scored.append((score, pathologist))

        # Sort by score
        scored.sort(key=lambda x: x[0], reverse=True)

        return [p for _, p in scored]

    def _determine_workflow(self, pathologist: PathologistProfile,
                          wsi_metadata: WSIMetadata,
                          assessment: Dict[str, Any],
                          ai_prescreening: Optional[Dict]) -> Dict[str, Any]:
        """Determine annotation workflow based on case"""
        workflow = {
            "mode": "standard",
            "annotation_levels": assessment["annotation_levels"],
            "ai_assistance": {},
            "tile_strategy": {},
            "quantification": {},
            "review_requirements": []
        }

        # Frozen section workflow (intraoperative)
        if wsi_metadata.frozen_section:
            workflow["mode"] = "frozen_section"
            workflow["time_limit_minutes"] = 20
            workflow["annotation_levels"] = [AnnotationLevel.SLIDE, AnnotationLevel.REGION]
            workflow["review_requirements"] = ["immediate_communication"]

        # Consultation workflow
        elif wsi_metadata.consultation_case:
            workflow["mode"] = "expert_consultation"
            workflow["annotation_levels"] = assessment["annotation_levels"]
            workflow["review_requirements"] = ["detailed_report", "literature_review"]

        # Quantification workflow
        elif assessment["quantification_needed"]:
            workflow["mode"] = "quantitative_analysis"

            if assessment["quantification_needed"] == "ki67_percentage":
                workflow["quantification"] = {
                    "type": "ki67",
                    "method": "ai_assisted" if pathologist.ihc_quantification_certified else "manual",
                    "minimum_cells": 500,
                    "hotspot_selection": True
                }

            elif assessment["quantification_needed"] == "mitotic_count":
                workflow["quantification"] = {
                    "type": "mitotic_count",
                    "method": "manual",  # AI not reliable enough yet
                    "hpf_count": 10,
                    "area_mm2": 2.37
                }

        # AI assistance configuration
        if assessment["suitable_for_ai_assistance"] and ai_prescreening:
            workflow["ai_assistance"] = {
                "tissue_segmentation": True,
                "cell_detection": AnnotationLevel.CELL in assessment["annotation_levels"],
                "region_proposals": True,
                "confidence_threshold": 0.80,
                "highlight_areas_of_interest": True
            }

        # Tile strategy for gigapixel images
        workflow["tile_strategy"] = self._determine_tile_strategy(
            wsi_metadata,
            assessment,
            ai_prescreening
        )

        # Review requirements
        if assessment["complexity_score"] > 10:
            workflow["review_requirements"].append("intradepartmental_consensus")

        if wsi_metadata.tissue_type in [TissueType.BRAIN, TissueType.BONE_MARROW]:
            workflow["review_requirements"].append("subspecialist_review")

        return workflow

    def _determine_tile_strategy(self, wsi_metadata: WSIMetadata,
                                assessment: Dict[str, Any],
                                ai_prescreening: Optional[Dict]) -> Dict[str, Any]:
        """
        Determine how to handle gigapixel image tiling.
        Critical for managing 10GB+ files that can't fit in memory.
        """
        strategy = {
            "tile_size": self.config.STREAMING_CONFIG["tile_size_pixels"],
            "overlap": self.config.STREAMING_CONFIG["overlap_pixels"],
            "magnification_levels": [],
            "navigation_mode": "ai_guided",
            "prefetch_strategy": "predictive"
        }

        # Determine which magnifications to use
        if AnnotationLevel.CELL in assessment["annotation_levels"]:
            strategy["magnification_levels"] = [20, 40]  # High mag for cells
        elif AnnotationLevel.REGION in assessment["annotation_levels"]:
            strategy["magnification_levels"] = [2, 10, 20]  # Multi-scale
        else:
            strategy["magnification_levels"] = [1, 4]  # Overview only

        # Navigation strategy based on AI prescreening
        if ai_prescreening:
            if ai_prescreening.get("high_interest_regions"):
                strategy["navigation_mode"] = "ai_guided"
                strategy["start_regions"] = ai_prescreening["high_interest_regions"][:5]

            # Skip background tiles
            if ai_prescreening.get("tissue_mask"):
                strategy["skip_background"] = True
                strategy["tissue_threshold"] = 0.1

        # Memory management for huge files
        if wsi_metadata.file_size_gb > 5:
            strategy["max_tiles_cached"] = 50
            strategy["aggressive_gc"] = True
        else:
            strategy["max_tiles_cached"] = 200

        # Prefetching for smooth navigation
        if wsi_metadata.tissue_coverage > 0.5:
            # Dense tissue, prefetch more
            strategy["prefetch_radius"] = 5
        else:
            # Sparse tissue, prefetch less
            strategy["prefetch_radius"] = 3

        return strategy

    def _determine_annotation_strategy(self, wsi_metadata: WSIMetadata,
                                      assessment: Dict[str, Any],
                                      workflow: Dict[str, Any]) -> Dict[str, Any]:
        """Determine specific annotation strategy for the case"""
        strategy = {
            "approach": "standard",
            "tools": [],
            "automation_level": "low",
            "collaboration_mode": "single_annotator"
        }

        # Cell counting cases
        if assessment["quantification_needed"] in ["ki67_percentage", "tps_score"]:
            strategy["approach"] = "ai_assisted_counting"
            strategy["tools"] = ["ai_cell_detector", "manual_correction_tool", "hotspot_finder"]
            strategy["automation_level"] = "high"

            # For Ki67, use hotspot approach
            if assessment["quantification_needed"] == "ki67_percentage":
                strategy["counting_method"] = "hotspot_500_cells"

        # Grading cases
        elif wsi_metadata.tissue_type == TissueType.BREAST:
            strategy["approach"] = "nottingham_grading"
            strategy["tools"] = ["tubule_scorer", "nuclear_grader", "mitosis_counter"]
            strategy["automation_level"] = "medium"

        elif wsi_metadata.tissue_type == TissueType.PROSTATE:
            strategy["approach"] = "gleason_grading"
            strategy["tools"] = ["pattern_classifier", "percentage_estimator"]
            strategy["collaboration_mode"] = "dual_review"  # High variability

        # Margin assessment for resections
        elif "resection" in wsi_metadata.specimen_type.lower():
            strategy["approach"] = "margin_assessment"
            strategy["tools"] = ["distance_measurement", "ink_detector"]
            strategy["critical_measurements"] = True

        # Multi-stain integration
        if wsi_metadata.stain_type == StainType.IF_MULTIPLEX:
            strategy["approach"] = "multiplex_analysis"
            strategy["tools"] = ["channel_separator", "colocalization_analyzer"]
            strategy["automation_level"] = "high"

        return strategy

    def _estimate_annotation_time(self, wsi_metadata: WSIMetadata,
                                 annotation_levels: List[AnnotationLevel],
                                 quantification_needed: Optional[str],
                                 ai_prescreening: Optional[Dict]) -> float:
        """Estimate time needed for annotation"""
        time_minutes = 0

        # Base time by specimen type
        base_times = {
            "biopsy": 5,
            "resection": 15,
            "frozen_section": 10,
            "consultation": 30
        }
        time_minutes += base_times.get(wsi_metadata.specimen_type, 10)

        # Add time for each annotation level
        for level in annotation_levels:
            if level == AnnotationLevel.CELL:
                if ai_prescreening and ai_prescreening.get("cell_count_estimated"):
                    # AI assists, faster
                    time_minutes += 5
                else:
                    # Manual cell counting
                    time_minutes += 30
            elif level == AnnotationLevel.REGION:
                time_minutes += 5
            elif level == AnnotationLevel.PATCH:
                time_minutes += 10

        # Quantification time
        if quantification_needed:
            if quantification_needed == "ki67_percentage":
                time_minutes += 10 if ai_prescreening else 30
            elif quantification_needed == "mitotic_count":
                time_minutes += 15

        # Quality issues add time
        if wsi_metadata.focus_quality < 0.7:
            time_minutes *= 1.3

        # Large images take longer
        if wsi_metadata.file_size_gb > 5:
            time_minutes *= 1.2

        return round(time_minutes)

    def _escalate_frozen_section(self, wsi_metadata: WSIMetadata) -> Dict[str, Any]:
        """Escalate frozen section when no pathologist available"""
        logger.critical(f"No pathologist available for frozen section {wsi_metadata.case_id}")

        return {
            "status": "critical_escalation",
            "reason": "frozen_section_no_pathologist",
            "action": "page_on_call_pathologist",
            "alternative": "notify_surgeon_of_delay"
        }


class TileComplexityAnalyzer:
    """
    Analyzes individual tiles for complexity and annotation needs.
    Essential for gigapixel images where we can't process everything.
    """

    def analyze_tile_complexity(self, tile: np.ndarray,
                               magnification: int) -> Dict[str, Any]:
        """Analyze a single tile for complexity and features"""
        complexity = {
            "tissue_percentage": self._calculate_tissue_percentage(tile),
            "cell_density": 0,
            "has_mitoses": False,
            "has_tumor": False,
            "staining_quality": 0,
            "focus_quality": 0
        }

        # Only analyze if sufficient tissue
        if complexity["tissue_percentage"] > 0.1:
            complexity["cell_density"] = self._estimate_cell_density(tile, magnification)
            complexity["focus_quality"] = self._assess_focus_quality(tile)
            complexity["staining_quality"] = self._assess_staining_quality(tile)

        return complexity

    def _calculate_tissue_percentage(self, tile: np.ndarray) -> float:
        """Calculate percentage of tile containing tissue vs background"""
        # Simple threshold - background is usually white
        gray = np.mean(tile, axis=2) if len(tile.shape) == 3 else tile
        tissue_mask = gray < 220  # Tissue is darker than background
        return np.mean(tissue_mask)

    def _estimate_cell_density(self, tile: np.ndarray, magnification: int) -> float:
        """Estimate number of cells per mm²"""
        # Placeholder - would use cell detection model
        # Higher magnification shows more detail
        if magnification >= 20:
            return 1000  # cells per mm²
        else:
            return 0  # Can't reliably count at low mag

    def _assess_focus_quality(self, tile: np.ndarray) -> float:
        """Assess if tile is in focus using gradient magnitude"""
        # Laplacian variance is a good focus metric
        gray = np.mean(tile, axis=2) if len(tile.shape) == 3 else tile
        laplacian_var = np.var(np.gradient(gray))

        # Normalize to 0-1
        return min(laplacian_var / 1000, 1.0)

    def _assess_staining_quality(self, tile: np.ndarray) -> float:
        """Assess staining quality (contrast, color balance)"""
        # Check color distribution for H&E
        if len(tile.shape) == 3:
            # Good H&E should have both pink and purple
            red_channel = tile[:, :, 0]
            blue_channel = tile[:, :, 2]

            contrast = np.std(red_channel) + np.std(blue_channel)
            return min(contrast / 100, 1.0)
        return 0.5