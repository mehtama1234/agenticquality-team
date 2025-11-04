"""
Digital Pathology Whole Slide Imaging Configuration
===================================================
CAP/CLIA compliant configuration for gigapixel pathology image annotation.
Handles multi-scale, multi-stain, quantitative analysis at massive scale.
"""
from typing import Dict, List, Any, Optional, Tuple
from enum import Enum
from dataclasses import dataclass
import math

class StainType(Enum):
    """Common staining methods in pathology"""
    H_AND_E = "hematoxylin_eosin"  # Standard tissue structure
    IHC_KI67 = "ki67"  # Proliferation marker
    IHC_HER2 = "her2"  # Breast cancer marker
    IHC_PD_L1 = "pd_l1"  # Immunotherapy marker
    IHC_ER = "estrogen_receptor"
    IHC_PR = "progesterone_receptor"
    SPECIAL_PAS = "periodic_acid_schiff"  # Fungi, glycogen
    SPECIAL_TRICHROME = "trichrome"  # Fibrosis
    SPECIAL_RETICULIN = "reticulin"  # Liver architecture
    IF_MULTIPLEX = "immunofluorescence"  # Multiple markers

class TissueType(Enum):
    """Tissue types requiring different expertise"""
    BREAST = "breast"
    PROSTATE = "prostate"
    LUNG = "lung"
    COLON = "colon"
    SKIN = "skin"
    LIVER = "liver"
    KIDNEY = "kidney"
    BRAIN = "brain"
    LYMPH_NODE = "lymph_node"
    BONE_MARROW = "bone_marrow"

class AnnotationLevel(Enum):
    """Hierarchical levels of annotation"""
    SLIDE = "slide"  # Whole slide level
    REGION = "region"  # Tissue regions (tumor, normal, necrosis)
    PATCH = "patch"  # High-power field areas
    CELL = "cell"  # Individual cells
    NUCLEUS = "nucleus"  # Nuclear features
    SUBCELLULAR = "subcellular"  # Mitochondria, etc.

class PathologistCredential(Enum):
    """Pathologist qualification levels"""
    BOARD_CERTIFIED_AP = "anatomic_pathology_board_certified"
    BOARD_CERTIFIED_CP = "clinical_pathology_board_certified"
    SUBSPECIALTY_FELLOW = "subspecialty_fellow"
    PATHOLOGY_RESIDENT_PGY4 = "pathology_resident_pgy4"
    PATHOLOGY_RESIDENT_PGY3 = "pathology_resident_pgy3"
    CYTOTECHNOLOGIST = "cytotechnologist"
    HISTOTECHNOLOGIST = "histotechnologist"

@dataclass
class CAPCLIARequirements:
    """CAP (College of American Pathologists) and CLIA requirements"""
    proficiency_testing_frequency_days: int = 180  # Twice yearly
    inter_pathologist_agreement_minimum: float = 0.80  # Lower than radiology
    turnaround_time_routine_hours: int = 24
    turnaround_time_urgent_hours: int = 4
    turnaround_time_frozen_minutes: int = 20
    specimen_retention_days: int = 14
    slide_retention_years: int = 10
    report_retention_years: int = 10
    amendment_documentation_required: bool = True

class DigitalPathologyConfig:
    """Configuration for digital pathology WSI annotation system"""

    # Regulatory requirements
    CAP_CLIA = CAPCLIARequirements()

    # Image specifications
    WSI_SPECIFICATIONS = {
        "max_size_pixels": (150000, 150000),  # Up to 150K x 150K
        "file_size_gb": 15,  # Up to 15GB per slide
        "pyramid_levels": 10,  # Zoom levels (1x to 40x)
        "tile_size_pixels": 256,  # Standard tile size
        "overlap_pixels": 32,  # Tile overlap for context
        "magnifications": [1, 2, 4, 10, 20, 40],  # Standard objectives
        "pixel_spacing_um": {  # Microns per pixel at each magnification
            40: 0.25,
            20: 0.50,
            10: 1.0,
            4: 2.5,
            2: 5.0,
            1: 10.0
        }
    }

    # Annotation hierarchy and scale
    ANNOTATION_HIERARCHY = {
        AnnotationLevel.SLIDE: {
            "objects_per_image": 1,
            "time_seconds": 30,
            "requires_pathologist": False
        },
        AnnotationLevel.REGION: {
            "objects_per_image": 10-50,
            "time_seconds": 120,
            "requires_pathologist": True
        },
        AnnotationLevel.PATCH: {
            "objects_per_image": 100-500,
            "time_seconds": 300,
            "requires_pathologist": True
        },
        AnnotationLevel.CELL: {
            "objects_per_image": 10000-1000000,  # Millions possible
            "time_seconds": 3600,  # 1 hour for manual
            "requires_pathologist": False  # AI can do bulk
        },
        AnnotationLevel.NUCLEUS: {
            "objects_per_image": 10000-1000000,
            "time_seconds": 7200,
            "requires_pathologist": False
        }
    }

    # Quantification requirements by marker
    QUANTIFICATION_METRICS = {
        "ki67": {
            "metric": "percentage_positive_nuclei",
            "count_minimum": 500,  # Count at least 500 cells
            "hotspot_selection": True,  # Find highest area
            "clinical_thresholds": [14, 20, 30]  # % cutoffs
        },
        "her2": {
            "metric": "ihc_score",
            "scoring_system": "0, 1+, 2+, 3+",
            "requires_fish_if_2plus": True,
            "circumferential_staining": True
        },
        "pd_l1": {
            "metric": "tumor_proportion_score",
            "count_minimum": 100,
            "viable_tumor_cells_only": True,
            "clinical_thresholds": [1, 50]  # % for therapy
        },
        "mitotic_count": {
            "metric": "mitoses_per_10_hpf",
            "high_power_fields": 10,
            "area_mm2": 2.37,  # Standard HPF area
            "distinguish_from_apoptosis": True
        },
        "tumor_infiltrating_lymphocytes": {
            "metric": "percentage_stromal_tils",
            "increments": 10,  # Report in 10% increments
            "exclude_areas": ["necrosis", "crush_artifact"]
        }
    }

    # Grading systems by cancer type
    GRADING_SYSTEMS = {
        "breast_nottingham": {
            "components": ["tubule_formation", "nuclear_pleomorphism", "mitotic_rate"],
            "score_range": [1, 3],  # Each component 1-3
            "total_range": [3, 9],
            "grades": {
                "1": [3, 4, 5],  # Well differentiated
                "2": [6, 7],     # Moderately differentiated
                "3": [8, 9]      # Poorly differentiated
            }
        },
        "prostate_gleason": {
            "primary_pattern": [1, 5],
            "secondary_pattern": [1, 5],
            "grade_groups": {
                "1": "3+3=6",
                "2": "3+4=7",
                "3": "4+3=7",
                "4": "8",
                "5": "9-10"
            },
            "requires_percentage": True  # % of each pattern
        },
        "colon_differentiation": {
            "categories": ["well", "moderate", "poor", "undifferentiated"],
            "gland_formation_threshold": 50  # % for grading
        }
    }

    # Subspecialty requirements
    SUBSPECIALTY_REQUIREMENTS = {
        TissueType.BREAST: ["breast_pathology", "general_surgical_pathology"],
        TissueType.PROSTATE: ["genitourinary_pathology", "general_surgical_pathology"],
        TissueType.BRAIN: ["neuropathology"],  # Highly specialized
        TissueType.LYMPH_NODE: ["hematopathology"],
        TissueType.SKIN: ["dermatopathology"],
        TissueType.LIVER: ["hepatopathology", "gi_pathology"],
        TissueType.BONE_MARROW: ["hematopathology"]
    }

    # Annotation time budgets (minutes)
    TIME_BUDGETS = {
        "simple_benign": 5,
        "complex_benign": 10,
        "malignant_grading": 15,
        "frozen_section": 10,  # Intraoperative
        "immunohistochemistry_scoring": 10,
        "ki67_counting_manual": 30,
        "ki67_counting_ai_assisted": 5,
        "tumor_synoptic_report": 20,
        "multidisciplinary_review": 30
    }

    # Inter-observer variability (known challenges)
    KNOWN_VARIABILITY = {
        "ki67_percentage": 0.20,  # ±20% between pathologists
        "her2_scoring": 0.15,  # 2+ vs 3+ challenging
        "gleason_grading": 0.30,  # High variability
        "mitotic_count": 0.40,  # Very high variability
        "tumor_percentage": 0.25,
        "margin_assessment": 0.10  # More consistent
    }

    # AI assistance capabilities
    AI_CAPABILITIES = {
        "tissue_segmentation": {
            "can_identify": ["tumor", "stroma", "necrosis", "normal", "artifact"],
            "accuracy": 0.92,
            "speed_gain": 50  # 50x faster than manual
        },
        "cell_detection": {
            "can_detect": ["nuclei", "mitoses", "lymphocytes", "tumor_cells"],
            "accuracy": 0.95,
            "throughput_cells_per_second": 10000
        },
        "biomarker_quantification": {
            "can_quantify": ["ki67", "pd_l1", "til_percentage"],
            "correlation_with_pathologist": 0.90,
            "fda_approved": ["ki67_breast"]
        },
        "quality_control": {
            "can_detect": ["tissue_folds", "air_bubbles", "out_of_focus", "staining_issues"],
            "pre_screen_efficiency": 0.98
        }
    }

    # Cost structure (much higher than radiology)
    COST_STRUCTURE = {
        "board_certified_pathologist_hourly": 200,
        "subspecialist_consultation": 500,  # Per case
        "cost_per_simple_case": 100,
        "cost_per_complex_case": 250,
        "cost_per_frozen_section": 150,
        "cost_per_ihc_panel": 300,
        "digital_storage_per_tb_yearly": 1000,
        "scanner_maintenance_yearly": 50000
    }

    # Streaming and tiling configuration
    STREAMING_CONFIG = {
        "max_tiles_in_memory": 100,  # Limited memory
        "prefetch_radius_tiles": 3,  # Prefetch surrounding tiles
        "cache_size_mb": 1000,
        "compression": "jpeg2000",
        "quality": 90,
        "color_normalization": "macenko",  # Stain normalization
        "background_threshold": 220,  # RGB value for white background
        "tissue_threshold": 0.1  # Minimum tissue percentage in tile
    }

    # Critical findings requiring immediate communication
    CRITICAL_FINDINGS = [
        "unexpected_malignancy",
        "high_grade_dysplasia",
        "invasive_carcinoma_in_margins",
        "wrong_patient_specimen",
        "inadequate_specimen",
        "frozen_section_discrepancy"
    ]

    # Turnaround time requirements
    TAT_REQUIREMENTS = {
        "frozen_section": 20,  # Minutes
        "rush_biopsy": 4,  # Hours
        "routine_biopsy": 24,  # Hours
        "complex_resection": 48,  # Hours
        "consultation": 72,  # Hours
        "molecular_testing": 168  # Hours (1 week)
    }

    @classmethod
    def calculate_tiles_per_slide(cls, magnification: int = 20) -> int:
        """Calculate number of tiles in a typical slide"""
        slide_area_mm2 = 15 * 15  # Typical tissue area
        pixel_spacing = cls.WSI_SPECIFICATIONS["pixel_spacing_um"][magnification]
        tile_size_um = cls.WSI_SPECIFICATIONS["tile_size_pixels"] * pixel_spacing
        tile_area_mm2 = (tile_size_um / 1000) ** 2
        return int(slide_area_mm2 / tile_area_mm2)

    @classmethod
    def estimate_annotation_time(cls, annotation_level: AnnotationLevel,
                                object_count: int, ai_assisted: bool = False) -> float:
        """Estimate time needed for annotation in minutes"""
        if annotation_level == AnnotationLevel.CELL:
            if ai_assisted:
                # AI counts, human validates
                return 5 + (object_count / 10000)  # 5 min base + 1 min per 10K cells
            else:
                # Manual counting
                return object_count / 100  # 100 cells per minute max

        elif annotation_level == AnnotationLevel.REGION:
            return object_count * 0.5  # 30 seconds per region

        else:
            return cls.ANNOTATION_HIERARCHY[annotation_level]["time_seconds"] / 60

    @classmethod
    def get_subspecialty_requirements(cls, tissue_type: TissueType) -> List[str]:
        """Get required subspecialties for tissue type"""
        return cls.SUBSPECIALTY_REQUIREMENTS.get(tissue_type, ["general_surgical_pathology"])

    @classmethod
    def get_quantification_requirements(cls, marker: str) -> Dict[str, Any]:
        """Get specific quantification requirements for a biomarker"""
        return cls.QUANTIFICATION_METRICS.get(marker.lower(), {})

    @classmethod
    def calculate_storage_requirements(cls, slides_per_year: int) -> Dict[str, float]:
        """Calculate digital storage requirements"""
        avg_size_gb = 3  # Average compressed size
        storage_gb = slides_per_year * avg_size_gb

        return {
            "primary_storage_tb": storage_gb / 1000,
            "backup_storage_tb": storage_gb / 1000,
            "archive_storage_tb": storage_gb / 1000 * cls.CAP_CLIA.slide_retention_years,
            "annual_cost": (storage_gb / 1000) * cls.COST_STRUCTURE["digital_storage_per_tb_yearly"]
        }