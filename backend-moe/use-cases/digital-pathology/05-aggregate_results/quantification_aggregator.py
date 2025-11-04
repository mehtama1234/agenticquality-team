"""
Quantification Results Aggregator for Digital Pathology
=======================================================
Aggregates cell counts, IHC scores, and grading from multiple annotators
working on gigapixel images with millions of cells.
"""
from typing import Dict, List, Any, Optional, Tuple
import logging
from datetime import datetime, timezone
from dataclasses import dataclass
import numpy as np
from scipy import stats
import json

logger = logging.getLogger(__name__)

@dataclass
class AggregatedPathologyResults:
    """Final aggregated results for a pathology case"""

    slide_id: str
    case_id: str
    specimen_type: str

    # Cell counting results (from millions of cells)
    total_cells_counted: int
    cell_type_distribution: Dict[str, int]

    # Quantification scores
    ki67_index: float
    ki67_confidence_interval: Tuple[float, float]
    pdl1_tps: float
    pdl1_category: str
    her2_score: int
    her2_classification: str

    # Grading
    tumor_grade: Dict[str, Any]
    grade_confidence: float

    # Tumor characteristics
    tumor_percentage: float
    necrosis_percentage: float
    stromal_percentage: float

    # Mitotic activity
    mitotic_count_per_10hpf: float
    mitotic_hotspot_location: Dict[str, int]

    # Quality metrics
    inter_annotator_agreement: float
    ai_contribution_percentage: float
    confidence_score: float

    # Clinical interpretation
    diagnosis: str
    stage_parameters: Dict[str, Any]
    prognostic_markers: Dict[str, Any]
    treatment_implications: List[str]

class QuantificationAggregator:
    """
    Aggregates quantitative pathology results from multiple sources
    """

    def __init__(self):
        self.aggregation_methods = {
            'cell_counts': 'statistical_consensus',
            'ki67': 'weighted_average_with_hotspot',
            'pdl1': 'clinical_category_consensus',
            'her2': 'asco_cap_guidelines',
            'grade': 'majority_with_tiebreaker',
            'mitotic': 'highest_count_method'  # Conservative for safety
        }

    async def aggregate_pathology_results(
        self,
        annotations: List[Dict[str, Any]],
        ai_results: Optional[Dict[str, Any]] = None,
        clinical_context: Optional[Dict[str, Any]] = None
    ) -> AggregatedPathologyResults:
        """
        Aggregate results from multiple pathologists and AI
        """

        logger.info(f"Aggregating {len(annotations)} annotations")

        # Separate expert annotations from trainee annotations
        expert_annotations = [a for a in annotations if a.get('annotator_level') == 'expert']
        trainee_annotations = [a for a in annotations if a.get('annotator_level') == 'trainee']

        # 1. Aggregate Cell Counts (potentially millions)
        cell_counts = await self._aggregate_cell_counts(
            expert_annotations,
            ai_results
        )

        # 2. Aggregate Ki-67 Index
        ki67_result = await self._aggregate_ki67(
            expert_annotations,
            ai_results
        )

        # 3. Aggregate PD-L1 TPS
        pdl1_result = await self._aggregate_pdl1(
            expert_annotations,
            ai_results
        )

        # 4. Aggregate HER2 Score
        her2_result = await self._aggregate_her2(
            expert_annotations,
            clinical_context
        )

        # 5. Aggregate Tumor Grade
        grade_result = await self._aggregate_grade(
            expert_annotations
        )

        # 6. Aggregate Region Quantification
        region_result = await self._aggregate_regions(
            expert_annotations,
            ai_results
        )

        # 7. Aggregate Mitotic Count
        mitotic_result = await self._aggregate_mitotic_count(
            expert_annotations,
            ai_results
        )

        # 8. Generate Clinical Interpretation
        clinical_interpretation = await self._generate_clinical_interpretation(
            cell_counts,
            ki67_result,
            pdl1_result,
            her2_result,
            grade_result,
            region_result,
            mitotic_result,
            clinical_context
        )

        # 9. Calculate Agreement Metrics
        agreement_metrics = await self._calculate_agreement_metrics(
            annotations
        )

        # 10. Calculate AI Contribution
        ai_contribution = self._calculate_ai_contribution(
            cell_counts,
            ai_results
        )

        # Build final aggregated results
        aggregated = AggregatedPathologyResults(
            slide_id=annotations[0]['slide_id'],
            case_id=annotations[0]['case_id'],
            specimen_type=annotations[0].get('specimen_type', 'unknown'),

            total_cells_counted=cell_counts['total_cells'],
            cell_type_distribution=cell_counts['distribution'],

            ki67_index=ki67_result['index'],
            ki67_confidence_interval=ki67_result['confidence_interval'],

            pdl1_tps=pdl1_result['tps'],
            pdl1_category=pdl1_result['category'],

            her2_score=her2_result['score'],
            her2_classification=her2_result['classification'],

            tumor_grade=grade_result,
            grade_confidence=agreement_metrics['grade_agreement'],

            tumor_percentage=region_result['tumor_percentage'],
            necrosis_percentage=region_result['necrosis_percentage'],
            stromal_percentage=region_result['stromal_percentage'],

            mitotic_count_per_10hpf=mitotic_result['count_per_10hpf'],
            mitotic_hotspot_location=mitotic_result['hotspot_location'],

            inter_annotator_agreement=agreement_metrics['overall_agreement'],
            ai_contribution_percentage=ai_contribution,
            confidence_score=self._calculate_confidence_score(agreement_metrics),

            diagnosis=clinical_interpretation['diagnosis'],
            stage_parameters=clinical_interpretation['stage_parameters'],
            prognostic_markers=clinical_interpretation['prognostic_markers'],
            treatment_implications=clinical_interpretation['treatment_implications']
        )

        # Log if there were significant disagreements
        if agreement_metrics['overall_agreement'] < 0.85:
            logger.warning(
                f"Low inter-annotator agreement: {agreement_metrics['overall_agreement']:.2f} "
                f"for slide {aggregated.slide_id}"
            )

        return aggregated

    async def _aggregate_cell_counts(
        self,
        annotations: List[Dict[str, Any]],
        ai_results: Optional[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Aggregate cell counts from multiple sources
        Handle millions of cells efficiently
        """

        all_counts = {}

        # Aggregate human counts
        for annotation in annotations:
            if 'cell_counts' in annotation:
                for cell_type, count in annotation['cell_counts'].items():
                    if cell_type not in all_counts:
                        all_counts[cell_type] = []
                    all_counts[cell_type].append(count)

        # AI provides the bulk counting for millions of cells
        if ai_results and 'cell_counts' in ai_results:
            ai_counts = ai_results['cell_counts']

            # AI counts all cells, humans validate samples
            for cell_type, ai_count in ai_counts.items():
                if cell_type in all_counts:
                    # Use AI for total, humans for validation
                    human_mean = np.mean(all_counts[cell_type])
                    human_std = np.std(all_counts[cell_type])

                    # Check if AI count is within reasonable range
                    if abs(ai_count - human_mean) < 3 * human_std:
                        # AI count is reasonable, use it for scale
                        all_counts[cell_type] = [ai_count]
                    else:
                        # AI count suspicious, flag for review
                        logger.warning(
                            f"AI count for {cell_type} ({ai_count}) differs significantly "
                            f"from human mean ({human_mean:.0f})"
                        )
                else:
                    # Only AI counted this type
                    all_counts[cell_type] = [ai_count]

        # Calculate final counts
        final_counts = {}
        for cell_type, counts in all_counts.items():
            if len(counts) > 1:
                # Remove outliers using IQR method
                q1 = np.percentile(counts, 25)
                q3 = np.percentile(counts, 75)
                iqr = q3 - q1
                lower_bound = q1 - 1.5 * iqr
                upper_bound = q3 + 1.5 * iqr

                filtered_counts = [c for c in counts if lower_bound <= c <= upper_bound]
                final_counts[cell_type] = int(np.median(filtered_counts))
            else:
                final_counts[cell_type] = int(counts[0])

        total_cells = sum(final_counts.values())

        return {
            'total_cells': total_cells,
            'distribution': final_counts,
            'cells_per_mm2': total_cells / self._get_tissue_area_mm2(annotations[0])
        }

    async def _aggregate_ki67(
        self,
        annotations: List[Dict[str, Any]],
        ai_results: Optional[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Aggregate Ki-67 proliferation index with hotspot analysis
        """

        ki67_indices = []
        hotspot_indices = []

        for annotation in annotations:
            if 'quantification' in annotation and 'ki67_index' in annotation['quantification']:
                ki67_indices.append(annotation['quantification']['ki67_index'])

                if 'ki67_hotspot' in annotation['quantification']:
                    hotspot_indices.append(annotation['quantification']['ki67_hotspot'])

        # AI can count thousands of cells accurately
        if ai_results and 'ki67' in ai_results:
            ai_ki67 = ai_results['ki67']

            # AI is very good at counting positive/negative cells
            # Use AI count but validate with human assessment
            if ki67_indices:
                human_mean = np.mean(ki67_indices)
                if abs(ai_ki67['index'] - human_mean) < 0.15:  # Within 15%
                    # Use AI's more comprehensive count
                    ki67_indices.append(ai_ki67['index'])

                    if 'hotspot_index' in ai_ki67:
                        hotspot_indices.append(ai_ki67['hotspot_index'])

        if not ki67_indices:
            return {'index': 0, 'confidence_interval': (0, 0), 'hotspot': 0}

        # Calculate weighted average (weight by expertise and cell count)
        weights = []
        for i, annotation in enumerate(annotations[:len(ki67_indices)]):
            weight = 1.0
            if annotation.get('annotator_level') == 'expert':
                weight *= 1.5
            if annotation.get('cells_counted', 0) > 500:
                weight *= 1.2
            weights.append(weight)

        if ai_results and len(ki67_indices) > len(annotations):
            weights.append(2.0)  # AI weight (counted more cells)

        weighted_mean = np.average(ki67_indices, weights=weights)

        # Calculate confidence interval
        std_error = stats.sem(ki67_indices)
        confidence_interval = stats.t.interval(
            0.95,
            len(ki67_indices) - 1,
            weighted_mean,
            std_error
        )

        # Use highest hotspot (conservative for clinical decisions)
        hotspot = max(hotspot_indices) if hotspot_indices else weighted_mean

        return {
            'index': weighted_mean,
            'confidence_interval': confidence_interval,
            'hotspot': hotspot,
            'based_on_cells': sum(a.get('cells_counted', 500) for a in annotations)
        }

    async def _aggregate_pdl1(
        self,
        annotations: List[Dict[str, Any]],
        ai_results: Optional[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Aggregate PD-L1 Tumor Proportion Score
        """

        tps_values = []

        for annotation in annotations:
            if 'quantification' in annotation and 'pdl1_tps' in annotation['quantification']:
                tps_values.append(annotation['quantification']['pdl1_tps'])

        if ai_results and 'pdl1_tps' in ai_results:
            # AI good at counting membrane staining
            tps_values.append(ai_results['pdl1_tps'])

        if not tps_values:
            return {'tps': 0, 'category': 'negative'}

        # Use median for TPS (robust to outliers)
        median_tps = np.median(tps_values)

        # Determine clinical category
        if median_tps < 1:
            category = 'negative'
        elif median_tps < 50:
            category = 'low_expression'
        else:
            category = 'high_expression'

        # Check for borderline cases
        is_borderline = False
        for threshold in [1, 50]:
            if any(abs(tps - threshold) < 5 for tps in tps_values):
                is_borderline = True
                break

        return {
            'tps': median_tps,
            'category': category,
            'is_borderline': is_borderline,
            'requires_confirmation': is_borderline,
            'individual_scores': tps_values
        }

    async def _aggregate_her2(
        self,
        annotations: List[Dict[str, Any]],
        clinical_context: Optional[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Aggregate HER2 scores following ASCO/CAP guidelines
        """

        her2_scores = []

        for annotation in annotations:
            if 'quantification' in annotation and 'her2_score' in annotation['quantification']:
                her2_scores.append(annotation['quantification']['her2_score'])

        if not her2_scores:
            return {'score': 0, 'classification': 'unknown'}

        # Majority vote for HER2
        score_counts = {}
        for score in her2_scores:
            score_counts[score] = score_counts.get(score, 0) + 1

        final_score = max(score_counts, key=score_counts.get)

        # Determine classification
        if final_score in [0, 1]:
            classification = 'negative'
        elif final_score == 2:
            classification = 'equivocal'  # Needs FISH testing
        elif final_score == 3:
            classification = 'positive'
        else:
            classification = 'unknown'

        # Check if additional testing needed
        needs_fish = (final_score == 2) or (
            len(set(her2_scores)) > 1 and 2 in her2_scores
        )

        return {
            'score': final_score,
            'classification': classification,
            'needs_fish': needs_fish,
            'agreement': len(set(her2_scores)) == 1,
            'individual_scores': her2_scores
        }

    async def _aggregate_grade(
        self,
        annotations: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Aggregate tumor grade using majority vote with expert preference
        """

        grades = []
        grade_details = []

        for annotation in annotations:
            if 'tumor_grade' in annotation:
                grade = annotation['tumor_grade']
                weight = 2 if annotation.get('annotator_level') == 'expert' else 1

                for _ in range(weight):
                    grades.append(grade.get('overall_grade'))
                    grade_details.append(grade)

        if not grades:
            return {'overall_grade': None}

        # Find most common grade
        grade_counts = {}
        for grade in grades:
            if grade is not None:
                grade_counts[grade] = grade_counts.get(grade, 0) + 1

        if not grade_counts:
            return {'overall_grade': None}

        final_grade = max(grade_counts, key=grade_counts.get)

        # For Nottingham grading, aggregate components
        if any('nottingham' in g for g in grade_details):
            nottingham_components = {
                'tubules': [],
                'nuclear': [],
                'mitotic': []
            }

            for detail in grade_details:
                if 'nottingham' in detail:
                    for component in nottingham_components:
                        if component in detail['nottingham']:
                            nottingham_components[component].append(
                                detail['nottingham'][component]
                            )

            # Use mode for each component
            final_nottingham = {}
            for component, values in nottingham_components.items():
                if values:
                    final_nottingham[component] = int(stats.mode(values).mode)

            return {
                'overall_grade': final_grade,
                'nottingham': final_nottingham,
                'total_score': sum(final_nottingham.values()),
                'agreement': len(set(grades)) == 1
            }

        return {
            'overall_grade': final_grade,
            'agreement': len(set(grades)) == 1
        }

    async def _aggregate_regions(
        self,
        annotations: List[Dict[str, Any]],
        ai_results: Optional[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Aggregate tissue region quantification
        """

        tumor_percentages = []
        necrosis_percentages = []
        stromal_percentages = []

        for annotation in annotations:
            if 'regions' in annotation:
                regions = annotation['regions']
                total_area = sum(r.get('area', 0) for r in regions)

                if total_area > 0:
                    tumor_area = sum(r.get('area', 0) for r in regions if r.get('type') == 'tumor')
                    necrosis_area = sum(r.get('area', 0) for r in regions if r.get('type') == 'necrosis')
                    stromal_area = sum(r.get('area', 0) for r in regions if r.get('type') == 'stroma')

                    tumor_percentages.append(100 * tumor_area / total_area)
                    necrosis_percentages.append(100 * necrosis_area / total_area)
                    stromal_percentages.append(100 * stromal_area / total_area)

        # AI can segment regions well
        if ai_results and 'region_percentages' in ai_results:
            ai_regions = ai_results['region_percentages']
            tumor_percentages.append(ai_regions.get('tumor', 0))
            necrosis_percentages.append(ai_regions.get('necrosis', 0))
            stromal_percentages.append(ai_regions.get('stroma', 0))

        return {
            'tumor_percentage': np.median(tumor_percentages) if tumor_percentages else 0,
            'necrosis_percentage': np.median(necrosis_percentages) if necrosis_percentages else 0,
            'stromal_percentage': np.median(stromal_percentages) if stromal_percentages else 0,
            'tissue_heterogeneity': np.std(tumor_percentages) if len(tumor_percentages) > 1 else 0
        }

    async def _aggregate_mitotic_count(
        self,
        annotations: List[Dict[str, Any]],
        ai_results: Optional[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Aggregate mitotic counts (important for grading)
        """

        mitotic_counts = []
        hotspot_locations = []

        for annotation in annotations:
            if 'mitotic_figures' in annotation:
                # Count per 10 high-power fields
                count = len(annotation['mitotic_figures'])
                hpf_area = annotation.get('hpf_count', 10)
                mitotic_counts.append(count * 10 / hpf_area)

                # Track hotspot
                if annotation['mitotic_figures']:
                    # Find area with most mitoses
                    hotspot_locations.append(
                        self._find_mitotic_hotspot(annotation['mitotic_figures'])
                    )

        # AI detection of mitotic figures
        if ai_results and 'mitotic_count' in ai_results:
            mitotic_counts.append(ai_results['mitotic_count'])

        if not mitotic_counts:
            return {
                'count_per_10hpf': 0,
                'hotspot_location': {'x': 0, 'y': 0}
            }

        # Use highest count (conservative for grading)
        max_count = max(mitotic_counts)

        # Find consensus hotspot
        if hotspot_locations:
            hotspot_x = np.median([h['x'] for h in hotspot_locations])
            hotspot_y = np.median([h['y'] for h in hotspot_locations])
            hotspot = {'x': int(hotspot_x), 'y': int(hotspot_y)}
        else:
            hotspot = {'x': 0, 'y': 0}

        return {
            'count_per_10hpf': max_count,
            'hotspot_location': hotspot,
            'individual_counts': mitotic_counts,
            'grade_category': self._mitotic_to_grade_category(max_count)
        }

    async def _generate_clinical_interpretation(
        self,
        cell_counts: Dict[str, Any],
        ki67_result: Dict[str, Any],
        pdl1_result: Dict[str, Any],
        her2_result: Dict[str, Any],
        grade_result: Dict[str, Any],
        region_result: Dict[str, Any],
        mitotic_result: Dict[str, Any],
        clinical_context: Optional[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Generate clinical interpretation from aggregated results
        """

        diagnosis_parts = []
        stage_params = {}
        prognostic_markers = {}
        treatment_implications = []

        # Primary diagnosis based on tissue type
        if clinical_context:
            tissue_type = clinical_context.get('tissue_type', 'unknown')
            if tissue_type == 'breast':
                diagnosis_parts.append("Invasive ductal carcinoma")
            elif tissue_type == 'prostate':
                diagnosis_parts.append("Prostatic adenocarcinoma")
            elif tissue_type == 'lung':
                diagnosis_parts.append("Non-small cell lung carcinoma")

        # Grade
        if grade_result.get('overall_grade'):
            diagnosis_parts.append(f"Grade {grade_result['overall_grade']}")
            stage_params['grade'] = grade_result['overall_grade']

        # Size/extent
        if region_result['tumor_percentage'] > 0:
            stage_params['tumor_percentage'] = region_result['tumor_percentage']

        # Prognostic markers
        prognostic_markers['ki67_index'] = ki67_result['index']
        prognostic_markers['pdl1_tps'] = pdl1_result['tps']
        prognostic_markers['her2_status'] = her2_result['classification']

        # Treatment implications based on markers
        if her2_result['classification'] == 'positive':
            treatment_implications.append("HER2-targeted therapy indicated")

        if pdl1_result['category'] == 'high_expression':
            treatment_implications.append("Consider immunotherapy")

        if ki67_result['index'] > 30:
            treatment_implications.append("High proliferation - consider aggressive therapy")

        # Combine diagnosis
        diagnosis = ", ".join(diagnosis_parts) if diagnosis_parts else "See report"

        return {
            'diagnosis': diagnosis,
            'stage_parameters': stage_params,
            'prognostic_markers': prognostic_markers,
            'treatment_implications': treatment_implications
        }

    async def _calculate_agreement_metrics(
        self,
        annotations: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Calculate inter-annotator agreement metrics
        """

        if len(annotations) < 2:
            return {
                'overall_agreement': 1.0,
                'grade_agreement': 1.0,
                'quantification_agreement': 1.0
            }

        agreements = []

        # Grade agreement
        grades = [a.get('tumor_grade', {}).get('overall_grade') for a in annotations]
        if len(set(grades)) == 1:
            agreements.append(1.0)
        else:
            agreements.append(0.5)  # Partial agreement

        # Ki-67 agreement (within 10%)
        ki67_values = [
            a.get('quantification', {}).get('ki67_index', 0)
            for a in annotations
        ]
        if ki67_values:
            cv = np.std(ki67_values) / np.mean(ki67_values) if np.mean(ki67_values) > 0 else 0
            agreements.append(1.0 - min(cv, 1.0))

        # Region agreement
        tumor_pcts = []
        for a in annotations:
            if 'regions' in a:
                regions = a['regions']
                total = sum(r.get('area', 0) for r in regions)
                tumor = sum(r.get('area', 0) for r in regions if r.get('type') == 'tumor')
                if total > 0:
                    tumor_pcts.append(tumor / total)

        if len(tumor_pcts) > 1:
            pct_cv = np.std(tumor_pcts) / np.mean(tumor_pcts) if np.mean(tumor_pcts) > 0 else 0
            agreements.append(1.0 - min(pct_cv, 1.0))

        overall_agreement = np.mean(agreements) if agreements else 1.0

        return {
            'overall_agreement': overall_agreement,
            'grade_agreement': agreements[0] if agreements else 1.0,
            'quantification_agreement': agreements[1] if len(agreements) > 1 else 1.0
        }

    def _calculate_ai_contribution(
        self,
        cell_counts: Dict[str, Any],
        ai_results: Optional[Dict[str, Any]]
    ) -> float:
        """
        Calculate percentage of work done by AI
        """

        if not ai_results:
            return 0.0

        # AI counted most of the millions of cells
        if 'cell_counts' in ai_results:
            # AI typically counts 90%+ of cells, humans validate samples
            return 90.0

        return 0.0

    def _calculate_confidence_score(
        self,
        agreement_metrics: Dict[str, Any]
    ) -> float:
        """
        Calculate overall confidence in the aggregated results
        """

        confidence = agreement_metrics['overall_agreement']

        # Adjust based on specific agreements
        if agreement_metrics.get('grade_agreement', 1.0) < 1.0:
            confidence *= 0.9  # Grade disagreement reduces confidence

        return min(max(confidence, 0.0), 1.0)

    def _get_tissue_area_mm2(self, annotation: Dict[str, Any]) -> float:
        """
        Calculate tissue area in mm²
        """

        # Get from annotation or estimate
        if 'tissue_area_mm2' in annotation:
            return annotation['tissue_area_mm2']

        # Estimate from tile count and magnification
        tiles_reviewed = annotation.get('tiles_viewed', 1000)
        tile_size_um = 256  # Typical tile size at 20x
        tile_area_mm2 = (tile_size_um / 1000) ** 2

        return tiles_reviewed * tile_area_mm2

    def _find_mitotic_hotspot(self, mitotic_figures: List[Dict[str, Any]]) -> Dict[str, int]:
        """
        Find the hotspot area with most mitotic figures
        """

        if not mitotic_figures:
            return {'x': 0, 'y': 0}

        # Find center of mitotic activity
        x_coords = [m['x'] for m in mitotic_figures]
        y_coords = [m['y'] for m in mitotic_figures]

        return {
            'x': int(np.median(x_coords)),
            'y': int(np.median(y_coords))
        }

    def _mitotic_to_grade_category(self, count_per_10hpf: float) -> str:
        """
        Convert mitotic count to grade category
        """

        if count_per_10hpf < 8:
            return 'low'
        elif count_per_10hpf < 17:
            return 'intermediate'
        else:
            return 'high'