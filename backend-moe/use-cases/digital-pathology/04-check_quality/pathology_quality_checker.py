"""
Digital Pathology Quality Checking System
=========================================
Ensures consistency in cell counting, grading, and quantification
across multiple annotators working on gigapixel images.
"""
from typing import Dict, List, Any, Optional, Tuple, Set
import logging
from datetime import datetime, timezone
from dataclasses import dataclass
import numpy as np
from scipy import stats
import math

logger = logging.getLogger(__name__)

@dataclass
class PathologyQualityMetrics:
    """Metrics for pathology annotation quality"""

    # Quantification consistency
    cell_count_variance: float
    ki67_index_std_dev: float
    pdl1_tps_agreement: float

    # Grading agreement
    grade_concordance: float
    gleason_kappa: float
    nottingham_agreement: float

    # Region annotation
    tumor_area_dice_score: float
    necrosis_detection_agreement: float

    # Critical finding detection
    mitotic_count_cv: float  # Coefficient of variation
    invasion_detection_agreement: float
    margin_assessment_concordance: float

    # Time and efficiency
    annotation_time_minutes: float
    tiles_reviewed: int
    zoom_changes: int

class PathologyQualityChecker:
    """
    Quality assurance for gigapixel pathology annotations
    """

    def __init__(self):
        self.cap_requirements = {
            'min_concordance': 0.85,  # CAP requirement
            'max_cv_quantification': 0.20,  # 20% coefficient of variation
            'min_region_dice': 0.80,
            'proficiency_test_frequency_days': 180  # Bi-annual
        }

    async def check_annotation_quality(
        self,
        primary_annotation: Dict[str, Any],
        validation_annotation: Optional[Dict[str, Any]] = None,
        ai_predictions: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Comprehensive quality check for pathology annotations
        """

        quality_results = {
            'timestamp': datetime.now(timezone.utc).isoformat(),
            'slide_id': primary_annotation['slide_id'],
            'checks_performed': [],
            'issues_found': [],
            'quality_score': 1.0,
            'requires_review': False
        }

        # 1. Check Cell Counting Consistency
        if 'cell_counts' in primary_annotation:
            count_quality = await self._check_counting_quality(
                primary_annotation['cell_counts'],
                validation_annotation['cell_counts'] if validation_annotation else None,
                ai_predictions['cell_counts'] if ai_predictions else None
            )
            quality_results['checks_performed'].append('cell_counting')
            quality_results['cell_count_quality'] = count_quality

            if count_quality['cv'] > self.cap_requirements['max_cv_quantification']:
                quality_results['issues_found'].append({
                    'type': 'high_count_variance',
                    'severity': 'major',
                    'details': f"CV={count_quality['cv']:.2f} exceeds threshold"
                })
                quality_results['requires_review'] = True

        # 2. Check Quantification Metrics (Ki-67, PD-L1, etc.)
        if 'quantification' in primary_annotation:
            quant_quality = await self._check_quantification_consistency(
                primary_annotation['quantification'],
                validation_annotation['quantification'] if validation_annotation else None
            )
            quality_results['checks_performed'].append('quantification')
            quality_results['quantification_quality'] = quant_quality

            # Ki-67 index check
            if 'ki67' in quant_quality:
                if quant_quality['ki67']['difference'] > 0.10:  # >10% difference
                    quality_results['issues_found'].append({
                        'type': 'ki67_disagreement',
                        'severity': 'major',
                        'details': f"Ki-67 difference: {quant_quality['ki67']['difference']:.1%}"
                    })

        # 3. Check Tumor Grading Agreement
        if 'tumor_grade' in primary_annotation:
            grade_agreement = await self._check_grading_agreement(
                primary_annotation['tumor_grade'],
                validation_annotation['tumor_grade'] if validation_annotation else None
            )
            quality_results['checks_performed'].append('tumor_grading')
            quality_results['grade_agreement'] = grade_agreement

            if grade_agreement['concordance'] < self.cap_requirements['min_concordance']:
                quality_results['issues_found'].append({
                    'type': 'grade_disagreement',
                    'severity': 'critical',  # Grade affects treatment
                    'details': f"Grade concordance: {grade_agreement['concordance']:.1%}"
                })
                quality_results['requires_review'] = True

        # 4. Check Region Segmentation Quality
        if 'regions' in primary_annotation:
            region_quality = await self._check_region_segmentation(
                primary_annotation['regions'],
                validation_annotation['regions'] if validation_annotation else None,
                ai_predictions['regions'] if ai_predictions else None
            )
            quality_results['checks_performed'].append('region_segmentation')
            quality_results['region_quality'] = region_quality

            if region_quality['tumor_dice'] < self.cap_requirements['min_region_dice']:
                quality_results['issues_found'].append({
                    'type': 'poor_tumor_segmentation',
                    'severity': 'major',
                    'details': f"Tumor Dice score: {region_quality['tumor_dice']:.2f}"
                })

        # 5. Check Mitotic Figure Detection
        if 'mitotic_figures' in primary_annotation:
            mitotic_quality = await self._check_mitotic_counting(
                primary_annotation['mitotic_figures'],
                validation_annotation['mitotic_figures'] if validation_annotation else None
            )
            quality_results['checks_performed'].append('mitotic_counting')
            quality_results['mitotic_quality'] = mitotic_quality

            # Mitotic count affects grade
            if mitotic_quality['agreement'] < 0.80:
                quality_results['issues_found'].append({
                    'type': 'mitotic_count_disagreement',
                    'severity': 'major',
                    'details': f"Mitotic agreement: {mitotic_quality['agreement']:.1%}"
                })

        # 6. Check Completeness of Review
        completeness = await self._check_annotation_completeness(primary_annotation)
        quality_results['checks_performed'].append('completeness')
        quality_results['completeness'] = completeness

        if completeness['tissue_coverage'] < 0.90:
            quality_results['issues_found'].append({
                'type': 'incomplete_review',
                'severity': 'major',
                'details': f"Only {completeness['tissue_coverage']:.1%} of tissue reviewed"
            })

        # 7. Check for Suspicious Patterns
        suspicious = await self._detect_suspicious_patterns(primary_annotation)
        if suspicious['issues']:
            quality_results['suspicious_patterns'] = suspicious
            for issue in suspicious['issues']:
                quality_results['issues_found'].append(issue)

        # Calculate overall quality score
        quality_results['quality_score'] = self._calculate_quality_score(quality_results)

        # Determine if consensus review needed
        if validation_annotation:
            consensus_needed = await self._check_if_consensus_needed(
                primary_annotation,
                validation_annotation
            )
            quality_results['consensus_required'] = consensus_needed

            if consensus_needed['required']:
                quality_results['requires_review'] = True
                quality_results['consensus_reason'] = consensus_needed['reasons']

        return quality_results

    async def _check_counting_quality(
        self,
        primary_counts: Dict[str, int],
        validation_counts: Optional[Dict[str, int]],
        ai_counts: Optional[Dict[str, int]]
    ) -> Dict[str, Any]:
        """
        Check consistency in cell counting across annotators
        """

        all_counts = [primary_counts]
        if validation_counts:
            all_counts.append(validation_counts)
        if ai_counts:
            all_counts.append(ai_counts)

        # Calculate coefficient of variation for each cell type
        count_stats = {}

        for cell_type in primary_counts.keys():
            counts = [c.get(cell_type, 0) for c in all_counts]

            if len(counts) > 1 and np.mean(counts) > 0:
                cv = np.std(counts) / np.mean(counts)
                count_stats[cell_type] = {
                    'mean': np.mean(counts),
                    'std': np.std(counts),
                    'cv': cv,
                    'counts': counts
                }
            else:
                count_stats[cell_type] = {
                    'mean': counts[0],
                    'std': 0,
                    'cv': 0,
                    'counts': counts
                }

        # Overall CV across all cell types
        all_cvs = [stats['cv'] for stats in count_stats.values() if stats['mean'] > 10]
        overall_cv = np.mean(all_cvs) if all_cvs else 0

        return {
            'cell_type_stats': count_stats,
            'cv': overall_cv,
            'acceptable': overall_cv < self.cap_requirements['max_cv_quantification']
        }

    async def _check_quantification_consistency(
        self,
        primary_quant: Dict[str, Any],
        validation_quant: Optional[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Check consistency in IHC quantification (Ki-67, PD-L1, HER2)
        """

        results = {}

        # Ki-67 proliferation index
        if 'ki67_index' in primary_quant:
            primary_ki67 = primary_quant['ki67_index']

            if validation_quant and 'ki67_index' in validation_quant:
                validation_ki67 = validation_quant['ki67_index']
                difference = abs(primary_ki67 - validation_ki67)

                results['ki67'] = {
                    'primary': primary_ki67,
                    'validation': validation_ki67,
                    'difference': difference,
                    'acceptable': difference <= 0.10  # Within 10%
                }

        # PD-L1 Tumor Proportion Score
        if 'pdl1_tps' in primary_quant:
            primary_pdl1 = primary_quant['pdl1_tps']

            if validation_quant and 'pdl1_tps' in validation_quant:
                validation_pdl1 = validation_quant['pdl1_tps']

                # Check if they fall in same clinical category
                categories = [(0, 1), (1, 50), (50, 100)]
                primary_cat = self._get_pdl1_category(primary_pdl1, categories)
                validation_cat = self._get_pdl1_category(validation_pdl1, categories)

                results['pdl1'] = {
                    'primary': primary_pdl1,
                    'validation': validation_pdl1,
                    'same_category': primary_cat == validation_cat,
                    'clinically_concordant': primary_cat == validation_cat
                }

        # HER2 scoring
        if 'her2_score' in primary_quant:
            primary_her2 = primary_quant['her2_score']

            if validation_quant and 'her2_score' in validation_quant:
                validation_her2 = validation_quant['her2_score']

                results['her2'] = {
                    'primary': primary_her2,
                    'validation': validation_her2,
                    'exact_match': primary_her2 == validation_her2,
                    'clinically_concordant': self._her2_clinically_concordant(
                        primary_her2, validation_her2
                    )
                }

        return results

    async def _check_grading_agreement(
        self,
        primary_grade: Dict[str, Any],
        validation_grade: Optional[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Check agreement in tumor grading (Nottingham, Gleason, etc.)
        """

        if not validation_grade:
            return {'concordance': 1.0, 'single_annotator': True}

        results = {}

        # Nottingham grading for breast cancer
        if 'nottingham' in primary_grade:
            primary_nottingham = primary_grade['nottingham']
            validation_nottingham = validation_grade.get('nottingham', {})

            # Check each component
            components_match = {
                'tubule_formation': primary_nottingham.get('tubules') == validation_nottingham.get('tubules'),
                'nuclear_pleomorphism': primary_nottingham.get('nuclear') == validation_nottingham.get('nuclear'),
                'mitotic_count': primary_nottingham.get('mitotic') == validation_nottingham.get('mitotic')
            }

            total_score_match = (
                sum([primary_nottingham.get('tubules', 0),
                     primary_nottingham.get('nuclear', 0),
                     primary_nottingham.get('mitotic', 0)]) ==
                sum([validation_nottingham.get('tubules', 0),
                     validation_nottingham.get('nuclear', 0),
                     validation_nottingham.get('mitotic', 0)])
            )

            results['nottingham'] = {
                'components_match': components_match,
                'total_score_match': total_score_match,
                'concordance': sum(components_match.values()) / len(components_match)
            }

        # Gleason grading for prostate cancer
        if 'gleason' in primary_grade:
            primary_gleason = primary_grade['gleason']
            validation_gleason = validation_grade.get('gleason', {})

            primary_score = primary_gleason.get('primary', 0) + primary_gleason.get('secondary', 0)
            validation_score = validation_gleason.get('primary', 0) + validation_gleason.get('secondary', 0)

            # Check if Grade Groups match (clinically relevant)
            primary_group = self._gleason_to_grade_group(primary_score)
            validation_group = self._gleason_to_grade_group(validation_score)

            results['gleason'] = {
                'primary_score': primary_score,
                'validation_score': validation_score,
                'exact_match': primary_score == validation_score,
                'grade_group_match': primary_group == validation_group,
                'clinically_concordant': abs(primary_score - validation_score) <= 1
            }

        # Overall concordance
        concordances = []
        if 'nottingham' in results:
            concordances.append(results['nottingham']['concordance'])
        if 'gleason' in results:
            concordances.append(1.0 if results['gleason']['grade_group_match'] else 0.0)

        overall_concordance = np.mean(concordances) if concordances else 1.0

        return {
            'concordance': overall_concordance,
            'details': results
        }

    async def _check_region_segmentation(
        self,
        primary_regions: List[Dict[str, Any]],
        validation_regions: Optional[List[Dict[str, Any]]],
        ai_regions: Optional[List[Dict[str, Any]]]
    ) -> Dict[str, Any]:
        """
        Check quality of region segmentation (tumor, necrosis, stroma)
        """

        results = {}

        # Calculate Dice scores for different tissue types
        tissue_types = ['tumor', 'necrosis', 'stroma', 'normal', 'inflammation']

        for tissue_type in tissue_types:
            primary_mask = self._regions_to_mask(primary_regions, tissue_type)

            dice_scores = []

            if validation_regions:
                validation_mask = self._regions_to_mask(validation_regions, tissue_type)
                dice = self._calculate_dice_score(primary_mask, validation_mask)
                dice_scores.append(dice)

            if ai_regions:
                ai_mask = self._regions_to_mask(ai_regions, tissue_type)
                dice = self._calculate_dice_score(primary_mask, ai_mask)
                dice_scores.append(dice)

            if dice_scores:
                results[f'{tissue_type}_dice'] = np.mean(dice_scores)

        # Check tumor percentage agreement
        primary_tumor_pct = self._calculate_tumor_percentage(primary_regions)

        if validation_regions:
            validation_tumor_pct = self._calculate_tumor_percentage(validation_regions)
            tumor_pct_diff = abs(primary_tumor_pct - validation_tumor_pct)
            results['tumor_percentage_difference'] = tumor_pct_diff
            results['tumor_percentage_concordant'] = tumor_pct_diff < 0.10  # Within 10%

        return results

    async def _check_mitotic_counting(
        self,
        primary_mitotic: List[Dict[str, Any]],
        validation_mitotic: Optional[List[Dict[str, Any]]]
    ) -> Dict[str, Any]:
        """
        Check mitotic figure detection and counting
        """

        # Count per high-power field
        primary_count = len(primary_mitotic)

        if not validation_mitotic:
            return {'count': primary_count, 'agreement': 1.0, 'single_annotator': True}

        validation_count = len(validation_mitotic)

        # Calculate agreement based on spatial overlap
        matched_mitoses = 0
        distance_threshold = 50  # pixels

        for p_mitosis in primary_mitotic:
            for v_mitosis in validation_mitotic:
                distance = np.sqrt(
                    (p_mitosis['x'] - v_mitosis['x'])**2 +
                    (p_mitosis['y'] - v_mitosis['y'])**2
                )
                if distance < distance_threshold:
                    matched_mitoses += 1
                    break

        # Calculate F1 score
        if primary_count > 0 or validation_count > 0:
            precision = matched_mitoses / primary_count if primary_count > 0 else 0
            recall = matched_mitoses / validation_count if validation_count > 0 else 0
            f1 = 2 * (precision * recall) / (precision + recall) if (precision + recall) > 0 else 0
        else:
            f1 = 1.0

        return {
            'primary_count': primary_count,
            'validation_count': validation_count,
            'matched': matched_mitoses,
            'agreement': f1,
            'count_difference': abs(primary_count - validation_count),
            'clinically_concordant': abs(primary_count - validation_count) <= 2
        }

    async def _check_annotation_completeness(
        self,
        annotation: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Check if pathologist reviewed all tissue adequately
        """

        # Check tissue coverage
        total_tissue_area = annotation.get('total_tissue_area', 0)
        reviewed_area = annotation.get('reviewed_area', 0)

        tissue_coverage = reviewed_area / total_tissue_area if total_tissue_area > 0 else 0

        # Check if all required fields are present
        required_fields = [
            'tumor_present', 'grade', 'margins', 'lymphovascular_invasion',
            'perineural_invasion', 'stage_parameters'
        ]

        missing_fields = [f for f in required_fields if f not in annotation]

        # Check zoom levels used (should review at multiple magnifications)
        zoom_levels = annotation.get('zoom_levels_used', [])
        adequate_zoom = len(zoom_levels) >= 3  # Low, medium, high

        # Check time spent
        time_spent = annotation.get('annotation_time_minutes', 0)
        adequate_time = time_spent >= 10  # Minimum 10 minutes for thorough review

        return {
            'tissue_coverage': tissue_coverage,
            'missing_fields': missing_fields,
            'complete': len(missing_fields) == 0,
            'adequate_zoom_levels': adequate_zoom,
            'adequate_time': adequate_time,
            'zoom_levels': zoom_levels,
            'time_spent_minutes': time_spent
        }

    async def _detect_suspicious_patterns(
        self,
        annotation: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Detect patterns that might indicate poor quality annotation
        """

        issues = []

        # Too fast annotation (rushing)
        time_spent = annotation.get('annotation_time_minutes', 0)
        tiles_viewed = annotation.get('tiles_viewed', 0)

        if tiles_viewed > 0:
            seconds_per_tile = (time_spent * 60) / tiles_viewed
            if seconds_per_tile < 2:  # Less than 2 seconds per tile
                issues.append({
                    'type': 'rushed_annotation',
                    'severity': 'major',
                    'details': f'Only {seconds_per_tile:.1f} seconds per tile'
                })

        # Inconsistent cell counting patterns
        if 'cell_counts_per_region' in annotation:
            counts = annotation['cell_counts_per_region']
            if len(counts) > 5:
                cv = np.std(counts) / np.mean(counts) if np.mean(counts) > 0 else 0
                if cv > 1.0:  # Very high variation
                    issues.append({
                        'type': 'inconsistent_counting',
                        'severity': 'minor',
                        'details': f'High variation in counts (CV={cv:.2f})'
                    })

        # Missing hot spots
        if 'ki67_hotspot' not in annotation and 'ki67_index' in annotation:
            issues.append({
                'type': 'missing_hotspot_analysis',
                'severity': 'major',
                'details': 'Ki-67 scored without hotspot identification'
            })

        # Suspicious round numbers
        if 'quantification' in annotation:
            quant = annotation['quantification']
            round_number_count = 0

            for key, value in quant.items():
                if isinstance(value, (int, float)) and value % 10 == 0 and value > 0:
                    round_number_count += 1

            if round_number_count >= 3:
                issues.append({
                    'type': 'excessive_rounding',
                    'severity': 'minor',
                    'details': 'Multiple round numbers suggest estimation rather than counting'
                })

        return {'issues': issues}

    async def _check_if_consensus_needed(
        self,
        primary: Dict[str, Any],
        validation: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Determine if consensus review is needed based on disagreements
        """

        reasons = []

        # Grade disagreement
        if 'tumor_grade' in primary and 'tumor_grade' in validation:
            if primary['tumor_grade'] != validation['tumor_grade']:
                reasons.append('grade_disagreement')

        # Margin status disagreement
        if primary.get('margins_positive') != validation.get('margins_positive'):
            reasons.append('margin_disagreement')

        # Invasion disagreement
        if primary.get('lymphovascular_invasion') != validation.get('lymphovascular_invasion'):
            reasons.append('lvi_disagreement')

        # Large quantification differences
        if 'quantification' in primary and 'quantification' in validation:
            if 'ki67_index' in primary['quantification']:
                diff = abs(
                    primary['quantification']['ki67_index'] -
                    validation['quantification'].get('ki67_index', 0)
                )
                if diff > 0.20:  # >20% difference
                    reasons.append('ki67_major_disagreement')

        # Mitotic count disagreement
        if 'mitotic_count' in primary and 'mitotic_count' in validation:
            if abs(primary['mitotic_count'] - validation['mitotic_count']) > 5:
                reasons.append('mitotic_count_disagreement')

        return {
            'required': len(reasons) > 0,
            'reasons': reasons,
            'priority': 'urgent' if any(r in ['margin_disagreement', 'grade_disagreement'] for r in reasons) else 'routine'
        }

    def _calculate_quality_score(self, quality_results: Dict[str, Any]) -> float:
        """
        Calculate overall quality score from all checks
        """

        score = 1.0

        # Deduct for issues based on severity
        for issue in quality_results.get('issues_found', []):
            if issue['severity'] == 'critical':
                score -= 0.30
            elif issue['severity'] == 'major':
                score -= 0.15
            elif issue['severity'] == 'minor':
                score -= 0.05

        # Bonus for good agreement
        if 'grade_agreement' in quality_results:
            if quality_results['grade_agreement']['concordance'] > 0.90:
                score += 0.10

        return max(0, min(1.0, score))

    def _get_pdl1_category(self, tps: float, categories: List[Tuple[float, float]]) -> int:
        """Get PD-L1 TPS category for clinical concordance"""
        for i, (low, high) in enumerate(categories):
            if low <= tps < high:
                return i
        return len(categories) - 1

    def _her2_clinically_concordant(self, score1: int, score2: int) -> bool:
        """Check if HER2 scores are clinically concordant"""
        # 0,1+ are negative; 2+ is equivocal; 3+ is positive
        negative = [0, 1]
        if score1 in negative and score2 in negative:
            return True
        return score1 == score2

    def _gleason_to_grade_group(self, score: int) -> int:
        """Convert Gleason score to Grade Group"""
        if score <= 6:
            return 1
        elif score == 7:
            return 2  # Simplified - actually depends on 3+4 vs 4+3
        elif score == 8:
            return 4
        else:
            return 5

    def _regions_to_mask(self, regions: List[Dict[str, Any]], tissue_type: str) -> np.ndarray:
        """Convert regions to binary mask for Dice calculation"""
        # Simplified - would need actual polygon to mask conversion
        # This is placeholder for the concept
        mask_size = 1000
        mask = np.zeros((mask_size, mask_size), dtype=bool)

        for region in regions:
            if region.get('type') == tissue_type:
                # Would fill polygon here
                pass

        return mask

    def _calculate_dice_score(self, mask1: np.ndarray, mask2: np.ndarray) -> float:
        """Calculate Dice coefficient between two masks"""
        intersection = np.logical_and(mask1, mask2).sum()
        union = mask1.sum() + mask2.sum()

        if union == 0:
            return 1.0 if intersection == 0 else 0.0

        return 2.0 * intersection / union

    def _calculate_tumor_percentage(self, regions: List[Dict[str, Any]]) -> float:
        """Calculate percentage of tissue that is tumor"""
        total_area = sum(r.get('area', 0) for r in regions)
        tumor_area = sum(r.get('area', 0) for r in regions if r.get('type') == 'tumor')

        return tumor_area / total_area if total_area > 0 else 0.0