#!/usr/bin/env python3
"""
Database Population Script
=========================

Creates a database with realistic worker profiles for testing and demonstration.
"""

import sys
import os
import sqlite3
import json
from datetime import datetime

# Add backend-moe to path
sys.path.insert(0, '/home/anishehta/agenticquality-team/backend-moe')

def create_workers_database():
    """Create a database with realistic worker data"""

    print("🗄️  Creating Workers Database")
    print("=" * 40)

    # Import worker profile generator
    try:
        from core.crowd_worker_profiles import CrowdWorkerGenerator, WorkerTier
        print("✅ Imported worker profile generator")
    except Exception as e:
        print(f"❌ Failed to import worker generator: {e}")
        return False

    # Create database and tables
    db_path = "/home/anishehta/agenticquality-team/backend-moe/crowd_workers.db"

    try:
        conn = sqlite3.connect(db_path)

        # Create comprehensive worker profiles table
        conn.execute("""
            CREATE TABLE IF NOT EXISTS worker_profiles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                worker_id TEXT UNIQUE NOT NULL,
                display_name TEXT NOT NULL,
                email TEXT,
                education_level TEXT,
                technical_skills TEXT,  -- JSON array
                domain_expertise TEXT, -- JSON object
                overall_rating REAL,
                min_hourly_rate REAL,
                worker_tier TEXT,
                completion_rate REAL,
                tasks_completed INTEGER,
                languages TEXT,  -- JSON array
                certifications TEXT,   -- JSON array
                location TEXT,
                availability TEXT,
                years_experience INTEGER,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Create worker pools table
        conn.execute("""
            CREATE TABLE IF NOT EXISTS worker_pools (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                pool_name TEXT UNIQUE NOT NULL,
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Create pool membership table
        conn.execute("""
            CREATE TABLE IF NOT EXISTS pool_memberships (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                worker_id TEXT,
                pool_name TEXT,
                assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (worker_id) REFERENCES worker_profiles (worker_id)
            )
        """)

        print("✅ Database tables created")

        # Generate realistic workers
        generator = CrowdWorkerGenerator()
        workers_created = 0

        # Create different types of worker pools
        pool_configs = [
            {"name": "medical_quality_pool", "focus": "medical_research", "count": 8, "min_tier": WorkerTier.SILVER},
            {"name": "tech_analysis_pool", "focus": "data_analysis", "count": 10, "min_tier": WorkerTier.BRONZE},
            {"name": "expert_validation_pool", "focus": "quality_assessment", "count": 6, "min_tier": WorkerTier.GOLD},
            {"name": "general_crowdwork_pool", "focus": "content_moderation", "count": 12, "min_tier": WorkerTier.BRONZE}
        ]

        for pool_config in pool_configs:
            # Create pool
            conn.execute("""
                INSERT OR IGNORE INTO worker_pools (pool_name, description)
                VALUES (?, ?)
            """, (pool_config["name"], f"Pool for {pool_config['focus']} workers"))

            # Generate workers for this pool
            for i in range(pool_config["count"]):
                # Generate worker with appropriate tier
                tier_options = [WorkerTier.BRONZE, WorkerTier.SILVER, WorkerTier.GOLD, WorkerTier.PLATINUM, WorkerTier.DIAMOND]
                min_tier_index = tier_options.index(pool_config["min_tier"])
                selected_tier = tier_options[min_tier_index + (i % (len(tier_options) - min_tier_index))]

                profile = generator.generate_worker(
                    skill_focus=pool_config["focus"],
                    tier=selected_tier
                )

                # Insert worker profile
                conn.execute("""
                    INSERT OR IGNORE INTO worker_profiles (
                        worker_id, display_name, email, education_level,
                        technical_skills, domain_expertise, overall_rating,
                        min_hourly_rate, worker_tier, completion_rate,
                        tasks_completed, languages, certifications,
                        location, availability, years_experience
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    profile.worker_id,
                    profile.display_name,
                    profile.email,
                    profile.education_level.value,
                    json.dumps(profile.technical_skills),
                    json.dumps(profile.domain_expertise),
                    profile.overall_rating,
                    profile.min_hourly_rate,
                    profile.worker_tier.value,
                    profile.completion_rate,
                    profile.tasks_completed,
                    json.dumps(profile.languages),
                    json.dumps([cert.get('name', cert) if isinstance(cert, dict) else cert for cert in profile.certifications]),
                    f"{profile.location.get('city', 'Unknown')}, {profile.location.get('country', 'Unknown')}",
                    profile.availability_pattern.value if hasattr(profile.availability_pattern, 'value') else str(profile.availability_pattern),
                    profile.years_crowdwork_experience
                ))

                # Add to pool
                conn.execute("""
                    INSERT INTO pool_memberships (worker_id, pool_name)
                    VALUES (?, ?)
                """, (profile.worker_id, pool_config["name"]))

                workers_created += 1

        conn.commit()

        # Verify data
        cursor = conn.execute("SELECT COUNT(*) FROM worker_profiles")
        total_workers = cursor.fetchone()[0]

        cursor = conn.execute("SELECT COUNT(*) FROM worker_pools")
        total_pools = cursor.fetchone()[0]

        print(f"✅ Database populated successfully:")
        print(f"   Workers created: {total_workers}")
        print(f"   Pools created: {total_pools}")
        print(f"   Database location: {db_path}")

        # Show sample data
        cursor = conn.execute("""
            SELECT wp.display_name, wp.worker_tier, wp.overall_rating,
                   wp.min_hourly_rate, pm.pool_name
            FROM worker_profiles wp
            JOIN pool_memberships pm ON wp.worker_id = pm.worker_id
            ORDER BY wp.overall_rating DESC
            LIMIT 5
        """)

        top_workers = cursor.fetchall()

        print(f"\n📊 Top 5 Workers by Rating:")
        for worker in top_workers:
            name, tier, rating, rate, pool = worker
            print(f"   {name} ({tier}) - {rating:.1f}★, ${rate:.0f}/hr in {pool}")

        # Show pool statistics
        cursor = conn.execute("""
            SELECT pm.pool_name, COUNT(*) as worker_count,
                   AVG(wp.overall_rating) as avg_rating,
                   AVG(wp.min_hourly_rate) as avg_rate
            FROM pool_memberships pm
            JOIN worker_profiles wp ON pm.worker_id = wp.worker_id
            GROUP BY pm.pool_name
        """)

        pool_stats = cursor.fetchall()

        print(f"\n📈 Pool Statistics:")
        for pool_name, count, avg_rating, avg_rate in pool_stats:
            print(f"   {pool_name}: {count} workers, {avg_rating:.1f}★ avg, ${avg_rate:.0f}/hr avg")

        conn.close()
        return True

    except Exception as e:
        print(f"❌ Database creation failed: {e}")
        import traceback
        traceback.print_exc()
        return False

def main():
    """Main function"""
    print("🚀 Worker Database Population Tool")
    print("=" * 50)

    success = create_workers_database()

    if success:
        print(f"\n🎉 SUCCESS! Database created with realistic worker data")
        print(f"\nNext steps:")
        print(f"1. Use the database in your routing demos")
        print(f"2. Import additional workers via CSV/JSON if needed")
        print(f"3. Test guideline-driven routing with real worker profiles")
        print(f"4. Deploy the REST API for production worker management")
    else:
        print(f"\n❌ FAILED to create database")

    return success

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)