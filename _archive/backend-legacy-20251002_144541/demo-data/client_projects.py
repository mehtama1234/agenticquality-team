"""
Demo Client Projects Data
========================

Sample client project data for populating the backend database.
This data was migrated from the frontend hardcoded data.
"""

from typing import List, Dict, Any

def get_demo_client_projects() -> List[Dict[str, Any]]:
    """
    Get demo client project data.
    Returns a list of project data dictionaries ready for database insertion.
    """
    projects = []

    # Project 1: E-commerce Product Categorization
    projects.append({
        "name": "Marketplace Product Categorization",
        "description": "AI-driven product categorization system achieving 96.8% accuracy across 12,000+ categories",
        "industry": "E-commerce",
        "complexity": "Complex",
        "is_real_project": True,
        "business_metrics": {
            "time_reduction": "78% (12 hours → 2.6 hours)",
            "cost_savings": "$45M annually",
            "accuracy_target": "96.8% (up from 74%)",
            "throughput_increase": "340% (3.2K → 14K products/day)",
            "automation_level": "78% overall"
        },
        "workflow": {
            "total_duration": 156,
            "expected_agents": 14,
            "expected_steps": 6,
            "estimated_time": "2.6 hours per batch",
            "accuracy": "96.8%"
        },
        "metadata": {
            "source_page": 1,
            "confidence": 0.95,
            "text_length": 2500,
            "guideline_quote": "Achieve 95%+ accuracy in product categorization with intelligent workflow automation..."
        }
    })

    # Project 2: Healthcare Claims Processing
    projects.append({
        "name": "Healthcare Claims Processing",
        "description": "Automated medical claims validation and processing system for insurance providers",
        "industry": "Healthcare",
        "complexity": "Complex",
        "is_real_project": True,
        "business_metrics": {
            "time_reduction": "65% (8 hours → 2.8 hours)",
            "cost_savings": "$12M annually",
            "accuracy_target": "94.2% (up from 82%)",
            "throughput_increase": "280% (500 → 1.9K claims/day)",
            "automation_level": "72% overall"
        },
        "workflow": {
            "total_duration": 168,
            "expected_agents": 12,
            "expected_steps": 5,
            "estimated_time": "2.8 hours per batch",
            "accuracy": "94.2%"
        },
        "metadata": {
            "source_page": 1,
            "confidence": 0.92,
            "text_length": 3200,
            "guideline_quote": "Ensure HIPAA compliance while maintaining processing speed and accuracy..."
        }
    })

    # Project 3: Financial Document Analysis
    projects.append({
        "name": "Financial Document Analysis",
        "description": "AI-powered financial document extraction and risk assessment system",
        "industry": "Finance",
        "complexity": "Medium",
        "is_real_project": True,
        "business_metrics": {
            "time_reduction": "58% (6 hours → 2.5 hours)",
            "cost_savings": "$8.5M annually",
            "accuracy_target": "91.8% (up from 78%)",
            "throughput_increase": "240% (200 → 680 docs/day)",
            "automation_level": "68% overall"
        },
        "workflow": {
            "total_duration": 150,
            "expected_agents": 8,
            "expected_steps": 4,
            "estimated_time": "2.5 hours per batch",
            "accuracy": "91.8%"
        },
        "metadata": {
            "source_page": 1,
            "confidence": 0.89,
            "text_length": 2800,
            "guideline_quote": "Maintain regulatory compliance while maximizing automation efficiency..."
        }
    })

    # Project 4: Legal Document Review
    projects.append({
        "name": "Legal Document Review & Analysis",
        "description": "Automated legal document classification and precedent matching system",
        "industry": "Legal",
        "complexity": "Complex",
        "is_real_project": True,
        "business_metrics": {
            "time_reduction": "82% (16 hours → 2.9 hours)",
            "cost_savings": "$22M annually",
            "accuracy_target": "93.1% (up from 71%)",
            "throughput_increase": "450% (80 → 440 docs/day)",
            "automation_level": "85% overall"
        },
        "workflow": {
            "total_duration": 174,
            "expected_agents": 16,
            "expected_steps": 7,
            "estimated_time": "2.9 hours per batch",
            "accuracy": "93.1%"
        },
        "metadata": {
            "source_page": 1,
            "confidence": 0.94,
            "text_length": 3800,
            "guideline_quote": "Ensure legal precedent accuracy while maintaining confidentiality standards..."
        }
    })

    # Project 5: Manufacturing Quality Control
    projects.append({
        "name": "Manufacturing Quality Control",
        "description": "AI-driven quality inspection and defect detection for automotive parts",
        "industry": "Manufacturing",
        "complexity": "Medium",
        "is_real_project": True,
        "business_metrics": {
            "time_reduction": "71% (5 hours → 1.45 hours)",
            "cost_savings": "$15M annually",
            "accuracy_target": "97.3% (up from 89%)",
            "throughput_increase": "320% (1.2K → 5K parts/day)",
            "automation_level": "74% overall"
        },
        "workflow": {
            "total_duration": 87,
            "expected_agents": 9,
            "expected_steps": 4,
            "estimated_time": "1.45 hours per batch",
            "accuracy": "97.3%"
        },
        "metadata": {
            "source_page": 1,
            "confidence": 0.91,
            "text_length": 2400,
            "guideline_quote": "Maintain ISO 9001 compliance while achieving zero-defect manufacturing..."
        }
    })

    # Project 6: Educational Content Moderation
    projects.append({
        "name": "Educational Content Moderation",
        "description": "Automated content review and safety validation for online learning platforms",
        "industry": "Education",
        "complexity": "Simple",
        "is_real_project": False,
        "business_metrics": {
            "time_reduction": "45% (4 hours → 2.2 hours)",
            "cost_savings": "$3.2M annually",
            "accuracy_target": "88.5% (up from 76%)",
            "throughput_increase": "180% (800 → 2.2K items/day)",
            "automation_level": "52% overall"
        },
        "workflow": {
            "total_duration": 132,
            "expected_agents": 6,
            "expected_steps": 3,
            "estimated_time": "2.2 hours per batch",
            "accuracy": "88.5%"
        },
        "metadata": {
            "source_page": 1,
            "confidence": 0.85,
            "text_length": 1800,
            "guideline_quote": "Ensure child safety while maintaining educational content quality..."
        }
    })

    return projects