#!/usr/bin/env python3
"""
Simple demonstration of realistic crowd worker profile generation
This standalone demo shows the key integration features without complex imports
"""

import sys
import os

# Add the backend-moe directory to the path
backend_moe_path = os.path.join(os.path.abspath('.'), 'backend-moe')
sys.path.insert(0, backend_moe_path)

# Import just the crowd worker profile generator
from core.crowd_worker_profiles import CrowdWorkerGenerator, WorkerTier, CrowdWorkerProfile


def demonstrate_crowd_worker_profiles():
    """Demonstrate realistic crowd worker profile generation"""

    print("=" * 70)
    print("Realistic Crowd Worker Profile Generation Demo")
    print("=" * 70)

    # Create generator
    generator = CrowdWorkerGenerator()

    print("\n1. Generating diverse worker profiles...")

    # Different skill focuses and tiers
    test_scenarios = [
        ("medical_research", WorkerTier.GOLD, "Medical Research Expert"),
        ("data_analysis", WorkerTier.SILVER, "Data Analysis Specialist"),
        ("content_moderation", WorkerTier.BRONZE, "Content Moderator"),
        ("translation", WorkerTier.PLATINUM, "Professional Translator"),
        ("image_annotation", WorkerTier.DIAMOND, "Elite Image Annotator")
    ]

    workers = []

    for skill_focus, tier, description in test_scenarios:
        print(f"\nGenerating {description} ({tier.value.title()} tier)...")
        worker = generator.generate_worker(skill_focus=skill_focus, tier=tier)
        workers.append(worker)

        print(f"  Name: {worker.display_name}")
        print(f"  Location: {worker.location}")
        print(f"  Education: {worker.education_level.value}")
        print(f"  Rating: {worker.overall_rating:.1f}/5.0")
        print(f"  Min Rate: ${worker.min_hourly_rate:.0f}/hr")
        print(f"  Tasks Completed: {worker.tasks_completed:,}")
        print(f"  Completion Rate: {worker.completion_rate:.1%}")
        print(f"  Top Skills: {', '.join(worker.technical_skills[:3])}")
        print(f"  Domains: {', '.join(worker.domain_expertise.keys())}")
        print(f"  Languages: {', '.join(worker.languages)}")

        # Extract certification names from the certification dictionaries
        cert_names = []
        if hasattr(worker, 'certifications') and worker.certifications:
            for cert in worker.certifications[:2]:
                if isinstance(cert, dict) and 'name' in cert:
                    cert_names.append(cert['name'])
                elif isinstance(cert, str):
                    cert_names.append(cert)

        if cert_names:
            print(f"  Certifications: {', '.join(cert_names)}")

    # Analyze diversity
    print("\n" + "=" * 70)
    print("2. Profile Diversity Analysis")
    print("=" * 70)

    countries = list(set(str(worker.location).split(', ')[-1] if isinstance(worker.location, str)
                        else worker.location.get('country', 'Unknown') for worker in workers))
    education_levels = list(set(worker.education_level.value for worker in workers))

    skill_distribution = {}
    for worker in workers:
        for skill in worker.technical_skills[:5]:
            skill_distribution[skill] = skill_distribution.get(skill, 0) + 1

    top_skills = sorted(skill_distribution.items(), key=lambda x: x[1], reverse=True)[:10]

    print(f"Geographic Diversity: {len(countries)} countries represented")
    print(f"Countries: {', '.join(countries)}")
    print(f"\nEducation Levels: {len(education_levels)} different levels")
    print(f"Levels: {', '.join(education_levels)}")

    print(f"\nSkill Distribution (top 10):")
    for skill, count in top_skills:
        print(f"  {skill}: {count} workers")

    # Performance analysis
    print("\n" + "=" * 70)
    print("3. Performance Analysis by Tier")
    print("=" * 70)

    tier_stats = {}
    for worker in workers:
        # Estimate tier from rating
        if worker.overall_rating >= 4.6:
            tier_name = "Diamond/Platinum"
        elif worker.overall_rating >= 4.2:
            tier_name = "Gold"
        elif worker.overall_rating >= 3.8:
            tier_name = "Silver"
        else:
            tier_name = "Bronze"

        if tier_name not in tier_stats:
            tier_stats[tier_name] = {
                'workers': [],
                'avg_rate': 0,
                'avg_completion': 0,
                'avg_tasks': 0
            }

        tier_stats[tier_name]['workers'].append(worker)

    for tier, stats in tier_stats.items():
        workers_in_tier = stats['workers']
        avg_rate = sum(w.min_hourly_rate for w in workers_in_tier) / len(workers_in_tier)
        avg_completion = sum(w.completion_rate for w in workers_in_tier) / len(workers_in_tier)
        avg_tasks = sum(w.tasks_completed for w in workers_in_tier) / len(workers_in_tier)

        print(f"\n{tier} Tier ({len(workers_in_tier)} workers):")
        print(f"  Average min hourly rate: ${avg_rate:.0f}")
        print(f"  Average completion rate: {avg_completion:.1%}")
        print(f"  Average tasks completed: {avg_tasks:,.0f}")

    # Specialization analysis
    print("\n" + "=" * 70)
    print("4. Domain Specialization Analysis")
    print("=" * 70)

    domain_expertise = {}
    for worker in workers:
        for domain, level in worker.domain_expertise.items():
            if domain not in domain_expertise:
                domain_expertise[domain] = []
            domain_expertise[domain].append((worker.display_name, level, worker.overall_rating))

    for domain, experts in domain_expertise.items():
        print(f"\n{domain.title()} Domain ({len(experts)} experts):")
        for name, level, rating in sorted(experts, key=lambda x: x[2], reverse=True)[:3]:
            print(f"  {name}: {level} level (Rating: {rating:.1f})")

    print("\n" + "=" * 70)
    print("Demo Complete!")
    print("\nKey Insights:")
    print("• Faker generates realistic, diverse crowd worker profiles")
    print("• Worker tiers correlate with performance and rates")
    print("• Skill focuses create appropriate domain expertise")
    print("• Geographic and educational diversity is well represented")
    print("• Profiles include realistic performance history and patterns")
    print("=" * 70)


if __name__ == "__main__":
    try:
        demonstrate_crowd_worker_profiles()
    except Exception as e:
        print(f"Demo failed: {e}")
        import traceback
        traceback.print_exc()