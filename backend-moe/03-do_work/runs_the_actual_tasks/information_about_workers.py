"""
Comprehensive Crowd Worker Profile Generator
==========================================

Generates realistic crowd worker profiles using Faker to simulate various
crowd platform dimensions for testing skillset matching and routing.

Dimensions covered:
- Personal & Professional Background
- Skills & Certifications
- Performance History & Ratings
- Work Patterns & Availability
- Platform Behavior & Preferences
- Specializations & Domain Expertise
- Quality & Reliability Metrics
- Economic & Geographic Factors
"""

from faker import Faker
from faker.providers import internet, person, company, address, date_time, lorem
import random
from typing import Dict, List, Any, Optional
from dataclasses import dataclass, field, asdict
from datetime import datetime, timedelta
from enum import Enum
import json
import uuid

# Initialize Faker with multiple locales for diversity
fake = Faker(['en_US', 'en_GB', 'en_CA', 'en_AU'])


class EducationLevel(Enum):
    HIGH_SCHOOL = "high_school"
    ASSOCIATES = "associates"
    BACHELORS = "bachelors"
    MASTERS = "masters"
    DOCTORATE = "doctorate"
    PROFESSIONAL = "professional"
    BOOTCAMP = "bootcamp"
    SELF_TAUGHT = "self_taught"


class WorkerTier(Enum):
    BRONZE = "bronze"
    SILVER = "silver"
    GOLD = "gold"
    PLATINUM = "platinum"
    DIAMOND = "diamond"


class AvailabilityPattern(Enum):
    FULL_TIME = "full_time"
    PART_TIME_MORNINGS = "part_time_mornings"
    PART_TIME_EVENINGS = "part_time_evenings"
    WEEKENDS_ONLY = "weekends_only"
    FLEXIBLE = "flexible"
    SEASONAL = "seasonal"
    PROJECT_BASED = "project_based"


@dataclass
class CrowdWorkerProfile:
    """Comprehensive crowd worker profile with realistic platform data"""

    # === IDENTITY & BASIC INFO ===
    worker_id: str = field(default_factory=lambda: f"cw_{uuid.uuid4().hex[:8]}")
    username: str = ""
    display_name: str = ""
    email: str = ""

    # Demographics
    age: int = 28
    location: Dict[str, str] = field(default_factory=dict)  # city, state, country, timezone
    languages: List[str] = field(default_factory=list)
    primary_language: str = "English"

    # === PROFESSIONAL BACKGROUND ===
    education_level: EducationLevel = EducationLevel.BACHELORS
    degree_fields: List[str] = field(default_factory=list)
    certifications: List[Dict[str, Any]] = field(default_factory=list)
    professional_experience: Dict[str, Any] = field(default_factory=dict)

    # Industry background
    industry_experience: List[str] = field(default_factory=list)  # ["healthcare", "finance"]
    years_experience_total: int = 5
    years_crowdwork_experience: float = 2.0

    # === SKILLS & CAPABILITIES ===
    # Technical skills
    technical_skills: List[str] = field(default_factory=list)
    software_proficiency: Dict[str, str] = field(default_factory=dict)  # tool -> level
    programming_languages: List[str] = field(default_factory=list)

    # Domain expertise
    domain_expertise: Dict[str, str] = field(default_factory=dict)  # domain -> level
    specialized_knowledge: List[str] = field(default_factory=list)

    # Soft skills
    communication_skills: str = "excellent"  # poor, fair, good, excellent, native
    analytical_thinking: int = 8  # 1-10 scale
    attention_to_detail: int = 7
    creativity_score: int = 6
    problem_solving: int = 7

    # === PLATFORM PERFORMANCE ===
    # Ratings & reviews
    overall_rating: float = 4.2  # 1-5 stars
    total_reviews: int = 47
    rating_breakdown: Dict[str, float] = field(default_factory=dict)  # quality, communication, timeliness

    # Task history
    tasks_completed: int = 156
    tasks_accepted: int = 180
    acceptance_rate: float = 0.87
    completion_rate: float = 0.95
    on_time_delivery_rate: float = 0.91

    # Quality metrics
    approval_rate: float = 0.96
    revision_request_rate: float = 0.12
    quality_bonus_earned: int = 23  # number of quality bonuses

    # Platform tier/status
    worker_tier: WorkerTier = WorkerTier.SILVER
    badges_earned: List[str] = field(default_factory=list)
    achievements: List[Dict[str, Any]] = field(default_factory=list)

    # === WORK PATTERNS ===
    # Availability
    availability_pattern: AvailabilityPattern = AvailabilityPattern.FLEXIBLE
    hours_per_week: int = 25
    typical_response_time_hours: float = 4.0
    preferred_work_hours: Dict[str, str] = field(default_factory=dict)  # day -> "9:00-17:00"

    # Task preferences
    preferred_task_types: List[str] = field(default_factory=list)
    preferred_task_duration: str = "medium"  # short (<1hr), medium (1-4hrs), long (4+hrs)
    min_hourly_rate: float = 15.0
    max_tasks_per_day: int = 8

    # Work style
    prefers_detailed_instructions: bool = True
    works_well_independently: bool = True
    collaboration_style: str = "responsive"  # responsive, proactive, independent
    feedback_receptiveness: str = "excellent"  # poor, fair, good, excellent

    # === ECONOMIC FACTORS ===
    # Rates & earnings
    hourly_rate_range: Dict[str, float] = field(default_factory=dict)  # min, max, avg
    total_earnings: float = 12500.0
    earnings_last_30_days: float = 1200.0
    price_competitiveness: str = "competitive"  # budget, competitive, premium

    # Economic motivation
    primary_motivation: str = "supplemental_income"  # primary_income, supplemental_income, skill_building
    financial_dependence: str = "moderate"  # low, moderate, high

    # === BEHAVIORAL PATTERNS ===
    # Communication
    communication_frequency: str = "regular"  # minimal, regular, frequent
    question_asking_tendency: str = "when_needed"  # rarely, when_needed, frequently
    update_providing: str = "proactive"  # reactive, when_asked, proactive

    # Task approach
    quality_vs_speed_preference: str = "quality_focused"  # speed_focused, balanced, quality_focused
    handles_ambiguity_well: bool = True
    improvisation_comfort: str = "comfortable"  # uncomfortable, neutral, comfortable

    # Platform engagement
    profile_completeness: float = 0.85  # 0-1
    last_active: datetime = field(default_factory=datetime.now)
    platform_loyalty: str = "moderate"  # low, moderate, high
    seeks_long_term_relationships: bool = True

    # === SPECIALIZATIONS ===
    # Domain-specific experience
    medical_background: Optional[Dict[str, Any]] = None
    legal_background: Optional[Dict[str, Any]] = None
    technical_background: Optional[Dict[str, Any]] = None
    creative_background: Optional[Dict[str, Any]] = None

    # Niche specializations
    niche_expertise: List[str] = field(default_factory=list)
    rare_skills: List[str] = field(default_factory=list)

    # === QUALITY & RELIABILITY ===
    # Consistency metrics
    quality_consistency: float = 0.88  # variance in quality scores
    deadline_reliability: float = 0.91
    communication_responsiveness: float = 0.85

    # Risk factors
    risk_factors: List[str] = field(default_factory=list)  # ["occasional_delays", "needs_clarification"]
    strengths: List[str] = field(default_factory=list)  # ["detail_oriented", "fast_learner"]

    # Growth indicators
    performance_trend: str = "improving"  # declining, stable, improving
    learning_velocity: float = 0.15  # how quickly they improve
    adaptation_to_feedback: str = "excellent"  # poor, fair, good, excellent

    # === PLATFORM-SPECIFIC DATA ===
    platforms: List[str] = field(default_factory=list)  # ["upwork", "mturk", "clickworker"]
    platform_specific_ratings: Dict[str, Dict[str, Any]] = field(default_factory=dict)
    cross_platform_consistency: float = 0.82

    # Verification status
    identity_verified: bool = True
    skills_verified: Dict[str, bool] = field(default_factory=dict)
    education_verified: bool = False
    background_check_passed: bool = True

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for JSON serialization"""
        return asdict(self)

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'CrowdWorkerProfile':
        """Create from dictionary"""
        return cls(**data)


class CrowdWorkerGenerator:
    """Generates realistic crowd worker profiles using Faker"""

    def __init__(self):
        self.skill_categories = {
            "data_analysis": {
                "related_skills": ["excel", "sql", "python", "r", "tableau", "statistics"],
                "certifications": ["Google Analytics", "Microsoft Excel Expert", "Tableau Desktop"],
                "industries": ["finance", "healthcare", "marketing", "research"]
            },
            "content_writing": {
                "related_skills": ["copywriting", "seo", "wordpress", "research", "editing"],
                "certifications": ["Google Ads", "HubSpot Content Marketing", "AP Style"],
                "industries": ["marketing", "journalism", "publishing", "e-commerce"]
            },
            "graphic_design": {
                "related_skills": ["photoshop", "illustrator", "figma", "sketch", "branding"],
                "certifications": ["Adobe Certified Expert", "Google UX Design", "Figma Certified"],
                "industries": ["advertising", "marketing", "gaming", "publishing"]
            },
            "medical_annotation": {
                "related_skills": ["medical_terminology", "anatomy", "icd_coding", "hipaa"],
                "certifications": ["Medical Coding", "HIPAA Training", "Medical Assistant"],
                "industries": ["healthcare", "medical_devices", "pharmaceuticals", "insurance"]
            },
            "legal_review": {
                "related_skills": ["legal_research", "contract_review", "compliance", "documentation"],
                "certifications": ["Paralegal Certificate", "Legal Research", "Contract Law"],
                "industries": ["legal", "compliance", "government", "finance"]
            },
            "software_testing": {
                "related_skills": ["manual_testing", "automation", "bug_reporting", "selenium"],
                "certifications": ["ISTQB Certified", "Selenium WebDriver", "Agile Testing"],
                "industries": ["technology", "software", "gaming", "fintech"]
            },
            "translation": {
                "related_skills": ["linguistics", "cultural_adaptation", "technical_translation"],
                "certifications": ["ATA Certified", "SDL Trados", "Native Speaker"],
                "industries": ["localization", "publishing", "legal", "medical"]
            }
        }

        self.domain_specializations = {
            "medical": {
                "sub_domains": ["radiology", "pathology", "cardiology", "oncology", "mental_health"],
                "required_knowledge": ["medical_terminology", "anatomy", "disease_classification"],
                "typical_background": ["nursing", "medical_assistant", "health_informatics"]
            },
            "legal": {
                "sub_domains": ["contract_law", "intellectual_property", "litigation", "compliance"],
                "required_knowledge": ["legal_terminology", "case_law", "regulatory_framework"],
                "typical_background": ["paralegal", "law_student", "legal_assistant"]
            },
            "financial": {
                "sub_domains": ["accounting", "tax_preparation", "financial_analysis", "fraud_detection"],
                "required_knowledge": ["financial_regulations", "accounting_principles", "risk_assessment"],
                "typical_background": ["accounting", "finance", "banking", "insurance"]
            }
        }

    def generate_worker(self,
                       skill_focus: Optional[str] = None,
                       tier: Optional[WorkerTier] = None,
                       experience_level: Optional[str] = None) -> CrowdWorkerProfile:
        """Generate a realistic crowd worker profile"""

        profile = CrowdWorkerProfile()

        # Basic identity
        profile.username = fake.user_name()
        profile.display_name = fake.name()
        profile.email = fake.email()
        profile.age = random.randint(22, 55)

        # Location
        profile.location = {
            "city": fake.city(),
            "state": fake.state(),
            "country": fake.country(),
            "timezone": random.choice(["EST", "CST", "MST", "PST", "GMT", "CET"])
        }

        # Languages
        primary_langs = ["English", "Spanish", "French", "German", "Portuguese", "Italian"]
        profile.primary_language = random.choice(primary_langs)
        profile.languages = [profile.primary_language]
        if random.random() < 0.3:  # 30% are multilingual
            profile.languages.append(random.choice([l for l in primary_langs if l != profile.primary_language]))

        # Education
        profile.education_level = random.choice(list(EducationLevel))
        if profile.education_level in [EducationLevel.BACHELORS, EducationLevel.MASTERS, EducationLevel.DOCTORATE]:
            fields = ["Computer Science", "Business", "Psychology", "English", "Biology", "Engineering", "Art", "Mathematics"]
            profile.degree_fields = [random.choice(fields)]

        # Work experience
        profile.years_experience_total = random.randint(1, 20)
        profile.years_crowdwork_experience = min(profile.years_experience_total, random.uniform(0.5, 8.0))

        # Industry experience
        industries = ["technology", "healthcare", "finance", "education", "retail", "manufacturing", "media"]
        profile.industry_experience = random.sample(industries, random.randint(1, 3))

        # Generate skills based on focus area
        if skill_focus and skill_focus in self.skill_categories:
            self._generate_focused_skills(profile, skill_focus)
        else:
            self._generate_general_skills(profile)

        # Performance metrics
        self._generate_performance_metrics(profile, tier)

        # Work patterns
        self._generate_work_patterns(profile)

        # Economic factors
        self._generate_economic_profile(profile)

        # Behavioral patterns
        self._generate_behavioral_patterns(profile)

        # Specializations
        if random.random() < 0.4:  # 40% have domain specializations
            self._generate_domain_specialization(profile)

        # Platform data
        self._generate_platform_data(profile)

        return profile

    def _generate_focused_skills(self, profile: CrowdWorkerProfile, skill_focus: str):
        """Generate skills for a specific focus area"""

        skill_info = self.skill_categories[skill_focus]

        # Add primary skill
        profile.technical_skills = [skill_focus]

        # Add related skills
        num_related = random.randint(2, 5)
        profile.technical_skills.extend(random.sample(skill_info["related_skills"], num_related))

        # Software proficiency
        for skill in profile.technical_skills:
            if skill in ["excel", "photoshop", "python", "sql"]:
                levels = ["beginner", "intermediate", "advanced", "expert"]
                profile.software_proficiency[skill] = random.choice(levels)

        # Certifications
        if random.random() < 0.6:  # 60% have relevant certifications
            num_certs = random.randint(1, 3)
            profile.certifications = [
                {
                    "name": cert,
                    "issuer": fake.company(),
                    "date_earned": fake.date_between(start_date='-5y', end_date='today'),
                    "verified": random.choice([True, False])
                }
                for cert in random.sample(skill_info["certifications"], min(num_certs, len(skill_info["certifications"])))
            ]

        # Industry alignment
        profile.industry_experience = random.sample(skill_info["industries"], random.randint(1, 2))

        # Domain expertise based on skills
        if skill_focus == "medical_annotation":
            profile.domain_expertise["medical"] = random.choice(["intermediate", "advanced", "expert"])
        elif skill_focus == "legal_review":
            profile.domain_expertise["legal"] = random.choice(["intermediate", "advanced", "expert"])
        elif skill_focus == "data_analysis":
            profile.domain_expertise["analytics"] = random.choice(["intermediate", "advanced", "expert"])

    def _generate_general_skills(self, profile: CrowdWorkerProfile):
        """Generate general skills for a generalist worker"""

        # Pick 2-4 skill areas
        skill_areas = random.sample(list(self.skill_categories.keys()), random.randint(2, 4))

        for area in skill_areas:
            skill_info = self.skill_categories[area]
            # Add 1-3 skills from each area
            num_skills = random.randint(1, 3)
            area_skills = random.sample(skill_info["related_skills"], num_skills)
            profile.technical_skills.extend(area_skills)

        # Remove duplicates
        profile.technical_skills = list(set(profile.technical_skills))

        # Software proficiency for common tools
        common_tools = ["excel", "word", "powerpoint", "google_docs", "slack"]
        for tool in common_tools:
            if random.random() < 0.7:  # 70% proficiency in common tools
                levels = ["beginner", "intermediate", "advanced"]
                profile.software_proficiency[tool] = random.choice(levels)

    def _generate_performance_metrics(self, profile: CrowdWorkerProfile, tier: Optional[WorkerTier]):
        """Generate realistic performance metrics"""

        # Determine tier if not specified
        if not tier:
            tier_weights = [0.15, 0.35, 0.35, 0.12, 0.03]  # Bronze to Diamond
            profile.worker_tier = random.choices(list(WorkerTier), weights=tier_weights)[0]
        else:
            profile.worker_tier = tier

        # Base metrics by tier
        tier_configs = {
            WorkerTier.BRONZE: {"rating": (3.0, 3.8), "completion": (0.75, 0.85), "approval": (0.80, 0.90)},
            WorkerTier.SILVER: {"rating": (3.8, 4.2), "completion": (0.85, 0.92), "approval": (0.90, 0.95)},
            WorkerTier.GOLD: {"rating": (4.2, 4.6), "completion": (0.92, 0.97), "approval": (0.95, 0.98)},
            WorkerTier.PLATINUM: {"rating": (4.6, 4.8), "completion": (0.97, 0.99), "approval": (0.98, 0.99)},
            WorkerTier.DIAMOND: {"rating": (4.8, 5.0), "completion": (0.99, 1.0), "approval": (0.99, 1.0)}
        }

        config = tier_configs[profile.worker_tier]

        profile.overall_rating = round(random.uniform(*config["rating"]), 2)
        profile.completion_rate = round(random.uniform(*config["completion"]), 3)
        profile.approval_rate = round(random.uniform(*config["approval"]), 3)

        # Related metrics
        profile.total_reviews = random.randint(10, 200)
        profile.tasks_completed = random.randint(20, 500)
        profile.tasks_accepted = int(profile.tasks_completed / profile.completion_rate)
        profile.acceptance_rate = round(random.uniform(0.70, 0.95), 3)
        profile.on_time_delivery_rate = round(random.uniform(0.80, 0.98), 3)

        # Rating breakdown
        profile.rating_breakdown = {
            "quality": round(profile.overall_rating + random.uniform(-0.2, 0.2), 2),
            "communication": round(profile.overall_rating + random.uniform(-0.3, 0.3), 2),
            "timeliness": round(profile.overall_rating + random.uniform(-0.2, 0.2), 2)
        }

        # Soft skills based on ratings
        profile.analytical_thinking = min(10, int(profile.overall_rating * 2 + random.uniform(-1, 1)))
        profile.attention_to_detail = min(10, int(profile.overall_rating * 2 + random.uniform(-1, 1)))
        profile.creativity_score = random.randint(4, 9)
        profile.problem_solving = min(10, int(profile.overall_rating * 2 + random.uniform(-0.5, 1)))

    def _generate_work_patterns(self, profile: CrowdWorkerProfile):
        """Generate realistic work patterns"""

        profile.availability_pattern = random.choice(list(AvailabilityPattern))

        # Hours per week based on pattern
        pattern_hours = {
            AvailabilityPattern.FULL_TIME: (35, 50),
            AvailabilityPattern.PART_TIME_MORNINGS: (15, 25),
            AvailabilityPattern.PART_TIME_EVENINGS: (15, 25),
            AvailabilityPattern.WEEKENDS_ONLY: (8, 16),
            AvailabilityPattern.FLEXIBLE: (20, 40),
            AvailabilityPattern.SEASONAL: (10, 30),
            AvailabilityPattern.PROJECT_BASED: (5, 45)
        }

        profile.hours_per_week = random.randint(*pattern_hours[profile.availability_pattern])

        # Response time
        profile.typical_response_time_hours = random.choice([0.5, 1, 2, 4, 8, 12, 24])

        # Task preferences
        if profile.technical_skills:
            num_preferred = min(len(profile.technical_skills), random.randint(1, 3))
            profile.preferred_task_types = random.sample(profile.technical_skills, num_preferred)
        else:
            profile.preferred_task_types = ["general_tasks"]
        profile.preferred_task_duration = random.choice(["short", "medium", "long"])
        profile.max_tasks_per_day = random.randint(3, 12)

    def _generate_economic_profile(self, profile: CrowdWorkerProfile):
        """Generate economic factors"""

        # Base rate by location and tier
        base_rates = {
            WorkerTier.BRONZE: (8, 15),
            WorkerTier.SILVER: (12, 25),
            WorkerTier.GOLD: (20, 40),
            WorkerTier.PLATINUM: (35, 60),
            WorkerTier.DIAMOND: (50, 100)
        }

        min_rate, max_rate = base_rates[profile.worker_tier]
        profile.min_hourly_rate = random.uniform(min_rate, max_rate)

        profile.hourly_rate_range = {
            "min": profile.min_hourly_rate,
            "max": profile.min_hourly_rate * random.uniform(1.2, 2.5),
            "avg": profile.min_hourly_rate * random.uniform(1.1, 1.8)
        }

        # Earnings based on hours and rates
        weekly_earnings = profile.hours_per_week * profile.hourly_rate_range["avg"]
        profile.earnings_last_30_days = weekly_earnings * 4.3
        profile.total_earnings = profile.earnings_last_30_days * profile.years_crowdwork_experience * 12

        profile.primary_motivation = random.choice([
            "primary_income", "supplemental_income", "skill_building", "flexibility"
        ])

    def _generate_behavioral_patterns(self, profile: CrowdWorkerProfile):
        """Generate behavioral characteristics"""

        profile.communication_frequency = random.choice(["minimal", "regular", "frequent"])
        profile.question_asking_tendency = random.choice(["rarely", "when_needed", "frequently"])
        profile.quality_vs_speed_preference = random.choice(["speed_focused", "balanced", "quality_focused"])

        profile.prefers_detailed_instructions = random.choice([True, False])
        profile.works_well_independently = random.choice([True, False])
        profile.handles_ambiguity_well = random.choice([True, False])

        # Generate strengths and risk factors
        possible_strengths = [
            "detail_oriented", "fast_learner", "reliable", "creative", "analytical",
            "responsive", "thorough", "efficient", "adaptable", "expert_communicator"
        ]
        profile.strengths = random.sample(possible_strengths, random.randint(2, 4))

        possible_risks = [
            "occasional_delays", "needs_clarification", "perfectionist_tendencies",
            "limited_availability", "communication_gaps"
        ]
        if random.random() < 0.3:  # 30% have risk factors
            profile.risk_factors = random.sample(possible_risks, random.randint(1, 2))

    def _generate_domain_specialization(self, profile: CrowdWorkerProfile):
        """Generate domain-specific expertise"""

        domain = random.choice(list(self.domain_specializations.keys()))
        domain_info = self.domain_specializations[domain]

        # Set domain expertise
        levels = ["beginner", "intermediate", "advanced", "expert"]
        profile.domain_expertise[domain] = random.choice(levels)

        # Add specialized knowledge
        profile.specialized_knowledge.extend(
            random.sample(domain_info["required_knowledge"], random.randint(1, 3))
        )

        # Add domain-specific background
        background_info = {
            "specialization": domain,
            "sub_domains": random.sample(domain_info["sub_domains"], random.randint(1, 2)),
            "background": random.choice(domain_info["typical_background"]),
            "years_experience": random.uniform(1, profile.years_experience_total)
        }

        if domain == "medical":
            profile.medical_background = background_info
        elif domain == "legal":
            profile.legal_background = background_info
        elif domain == "financial":
            profile.technical_background = background_info

    def _generate_platform_data(self, profile: CrowdWorkerProfile):
        """Generate platform-specific data"""

        platforms = ["upwork", "freelancer", "fiverr", "mturk", "clickworker", "appen", "lionbridge"]
        profile.platforms = random.sample(platforms, random.randint(1, 3))

        # Platform-specific ratings
        for platform in profile.platforms:
            variance = random.uniform(-0.3, 0.3)
            platform_rating = max(1.0, min(5.0, profile.overall_rating + variance))

            profile.platform_specific_ratings[platform] = {
                "rating": round(platform_rating, 2),
                "reviews": random.randint(5, 50),
                "completion_rate": round(profile.completion_rate + random.uniform(-0.05, 0.05), 3)
            }

        # Verification status
        profile.identity_verified = random.choice([True, True, True, False])  # 75% verified
        profile.background_check_passed = random.choice([True, True, False])  # 66% passed

        # Skills verification
        for skill in profile.technical_skills[:3]:  # Verify top 3 skills
            profile.skills_verified[skill] = random.choice([True, False])

    def generate_worker_pool(self,
                           size: int = 50,
                           skill_distribution: Optional[Dict[str, float]] = None) -> List[CrowdWorkerProfile]:
        """Generate a pool of diverse crowd workers"""

        if not skill_distribution:
            # Default distribution
            skill_distribution = {
                "data_analysis": 0.25,
                "content_writing": 0.20,
                "medical_annotation": 0.15,
                "graphic_design": 0.15,
                "legal_review": 0.10,
                "software_testing": 0.10,
                "translation": 0.05
            }

        workers = []

        for i in range(size):
            # Choose skill focus based on distribution
            if random.random() < 0.7:  # 70% have focused skills
                skill_focus = random.choices(
                    list(skill_distribution.keys()),
                    weights=list(skill_distribution.values())
                )[0]
            else:
                skill_focus = None  # Generalist

            worker = self.generate_worker(skill_focus=skill_focus)
            workers.append(worker)

        return workers

    def save_worker_pool(self, workers: List[CrowdWorkerProfile], filename: str):
        """Save worker pool to JSON file"""
        data = [worker.to_dict() for worker in workers]
        with open(filename, 'w') as f:
            json.dump(data, f, indent=2, default=str)

    def load_worker_pool(self, filename: str) -> List[CrowdWorkerProfile]:
        """Load worker pool from JSON file"""
        with open(filename, 'r') as f:
            data = json.load(f)

        return [CrowdWorkerProfile.from_dict(worker_data) for worker_data in data]


# Utility functions for integration
def generate_diverse_crowd_workers(count: int = 100) -> List[CrowdWorkerProfile]:
    """Generate a diverse pool of crowd workers for testing"""
    generator = CrowdWorkerGenerator()
    return generator.generate_worker_pool(count)


def create_specialty_crowd_pool(specialty: str, count: int = 20) -> List[CrowdWorkerProfile]:
    """Create a pool focused on a specific specialty"""
    generator = CrowdWorkerGenerator()
    return [generator.generate_worker(skill_focus=specialty) for _ in range(count)]


if __name__ == "__main__":
    # Demo usage
    generator = CrowdWorkerGenerator()

    # Generate sample workers
    medical_worker = generator.generate_worker(skill_focus="medical_annotation", tier=WorkerTier.GOLD)
    general_worker = generator.generate_worker()

    print("Sample Medical Annotation Worker:")
    print(f"Name: {medical_worker.display_name}")
    print(f"Rating: {medical_worker.overall_rating}/5.0")
    print(f"Skills: {', '.join(medical_worker.technical_skills)}")
    print(f"Domain Expertise: {medical_worker.domain_expertise}")
    print(f"Hourly Rate: ${medical_worker.min_hourly_rate:.2f} - ${medical_worker.hourly_rate_range['max']:.2f}")
    print(f"Availability: {medical_worker.hours_per_week} hrs/week")

    print("\n" + "="*50)

    # Generate a diverse pool
    pool = generator.generate_worker_pool(10)
    print(f"\nGenerated pool of {len(pool)} workers:")
    for worker in pool:
        print(f"{worker.display_name}: {worker.worker_tier.value} tier, "
              f"{', '.join(worker.technical_skills[:2])}, "
              f"${worker.min_hourly_rate:.0f}/hr")