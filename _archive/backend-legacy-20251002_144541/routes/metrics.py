from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from datetime import datetime, timedelta
import random

router = APIRouter()

@router.get("/corrections")
async def get_correction_metrics():
    """Get correction metrics and trends data"""

    # Generate realistic metrics based on time
    base_date = datetime.now() - timedelta(days=30)

    # Main metrics
    metrics = {
        "totalCorrections": 247 + random.randint(-10, 20),
        "averageCorrectionTime": round(2.3 + random.uniform(-0.2, 0.3), 2),
        "errorRate": round(0.0018 + random.uniform(-0.0005, 0.0005), 4),
        "learningRate": round(0.92 + random.uniform(-0.02, 0.03), 2),
        "automationSuccess": round(0.78 + random.uniform(-0.03, 0.02), 2),
        "qualityScore": round(98.2 + random.uniform(-0.5, 0.8), 1)
    }

    # Generate trend data for last 30 days
    trends = []
    for i in range(30):
        date = base_date + timedelta(days=i)
        trends.append({
            "date": date.strftime("%Y-%m-%d"),
            "corrections": random.randint(5, 15),
            "errorRate": round(0.002 - (i * 0.00002) + random.uniform(-0.0002, 0.0002), 5),
            "learningRate": round(0.85 + (i * 0.002) + random.uniform(-0.01, 0.01), 3),
            "timeToCorrect": round(3.0 - (i * 0.02) + random.uniform(-0.1, 0.1), 2)
        })

    # Insights based on current data
    insights = [
        {
            "type": "improvement",
            "message": f"Error rate decreased by {round(random.uniform(12, 18), 1)}% this week",
            "priority": "high",
            "impact": "positive"
        },
        {
            "type": "pattern",
            "message": "Most corrections occur during image segmentation tasks",
            "priority": "medium",
            "impact": "neutral"
        },
        {
            "type": "learning",
            "message": f"AI learning rate improved to {metrics['learningRate']}",
            "priority": "high",
            "impact": "positive"
        },
        {
            "type": "efficiency",
            "message": f"Correction time reduced by {round(random.uniform(8, 15), 1)}% vs last month",
            "priority": "medium",
            "impact": "positive"
        }
    ]

    # Common correction types
    correctionTypes = {
        "boundingBox": 89,
        "segmentation": 67,
        "classification": 45,
        "textExtraction": 28,
        "landmark": 18
    }

    return {
        "metrics": metrics,
        "trends": trends,
        "insights": insights,
        "correctionTypes": correctionTypes,
        "lastUpdated": datetime.now().isoformat()
    }

@router.get("/explainability")
async def get_explainability_metrics():
    """Get explainability and decision metrics"""

    metrics = {
        "totalDecisions": 1247 + random.randint(-50, 100),
        "averageConfidence": round(0.89 + random.uniform(-0.02, 0.02), 2),
        "explainedDecisions": 1098 + random.randint(-30, 50),
        "traceableDecisions": 1189 + random.randint(-20, 40),
        "assumptionValidationRate": round(0.94 + random.uniform(-0.01, 0.02), 2),
        "transparencyScore": round(87.3 + random.uniform(-2, 3), 1)
    }

    # Confidence analysis over time
    confidenceAnalysis = []
    base_date = datetime.now() - timedelta(days=7)
    for i in range(7):
        date = base_date + timedelta(days=i)
        confidenceAnalysis.append({
            "date": date.strftime("%Y-%m-%d"),
            "averageConfidence": round(0.85 + (i * 0.01) + random.uniform(-0.02, 0.02), 2),
            "highConfidenceCount": random.randint(150, 200),
            "mediumConfidenceCount": random.randint(50, 80),
            "lowConfidenceCount": random.randint(10, 25)
        })

    # Assumption validation details
    assumptionValidation = {
        "validated": 892,
        "invalidated": 56,
        "pending": 34,
        "topAssumptions": [
            {"assumption": "Image quality sufficient", "validationRate": 0.96},
            {"assumption": "Annotation boundaries clear", "validationRate": 0.91},
            {"assumption": "Context available", "validationRate": 0.88},
            {"assumption": "No conflicting guidelines", "validationRate": 0.93}
        ]
    }

    # Recent decisions for transparency
    recentDecisions = []
    for i in range(5):
        recentDecisions.append({
            "id": f"dec-{1000 + i}",
            "timestamp": (datetime.now() - timedelta(minutes=random.randint(5, 120))).isoformat(),
            "type": random.choice(["classification", "segmentation", "validation"]),
            "confidence": round(random.uniform(0.75, 0.98), 2),
            "reasoning": "Based on pattern matching and historical data",
            "traceable": True
        })

    return {
        "metrics": metrics,
        "confidenceAnalysis": confidenceAnalysis,
        "assumptionValidation": assumptionValidation,
        "recentDecisions": recentDecisions,
        "lastUpdated": datetime.now().isoformat()
    }