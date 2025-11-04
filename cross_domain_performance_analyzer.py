#!/usr/bin/env python3
"""
Cross-Domain Performance Analysis for Isaac Emerald Project
Extracts performance metrics across different project domains/types for dashboard implementation
"""

import json
import csv
import os
from collections import defaultdict, Counter
from datetime import datetime
import re

class CrossDomainPerformanceAnalyzer:
    def __init__(self, base_path):
        self.base_path = base_path
        self.domain_mapping = {
            # Science & Mathematics
            'numbers': 'Science & Math',
            'earthquake': 'Science & Math',
            'uncovered_treasure': 'Science & Math',

            # Language & Communication
            'google_translate': 'Language & Communication',
            'dictionary': 'Language & Communication',
            'word_associations': 'Language & Communication',
            'sentiment': 'Language & Communication',
            'grammar': 'Language & Communication',
            'ai_writer': 'Language & Communication',

            # News & Media
            'news': 'News & Media',
            'online_movie_database': 'News & Media',
            'imdb': 'News & Media',

            # Business & Finance
            'jsearch': 'Business & Finance',
            'alpha_vantage': 'Business & Finance',
            'yahoo_finance': 'Business & Finance',
            'coindesk': 'Business & Finance',
            'finance': 'Business & Finance',

            # Travel & Transportation
            'booking': 'Travel & Transportation',
            'airport': 'Travel & Transportation',
            'timetable': 'Travel & Transportation',
            'flixbus': 'Travel & Transportation',
            'hotels': 'Travel & Transportation',

            # Entertainment & Music
            'soundcloud': 'Entertainment & Music',
            'youtube': 'Entertainment & Music',
            'spotify': 'Entertainment & Music',
            'deezer': 'Entertainment & Music',

            # Social & Communication
            'whatsapp': 'Social & Communication',
            'tiktok': 'Social & Communication',
            'facebook': 'Social & Communication',
            'twitter': 'Social & Communication',

            # Sports & Health
            'sports': 'Sports & Health',
            'exercise': 'Sports & Health',
            'exercisedb': 'Sports & Health',

            # Weather & Environment
            'weather': 'Weather & Environment',
            'hourly_forecast': 'Weather & Environment',

            # Search & Utilities
            'google_search': 'Search & Utilities',
            'web_search': 'Search & Utilities',
            'utility': 'Search & Utilities',
            'real_time_events': 'Search & Utilities',

            # Astrology & Lifestyle
            'horoscope': 'Astrology & Lifestyle',
            'astrology': 'Astrology & Lifestyle',
        }

        self.performance_data = defaultdict(lambda: {
            'total_calls': 0,
            'successful_calls': 0,
            'parallel_calls': 0,
            'error_calls': 0,
            'error_types': defaultdict(int),
            'tools_used': set(),
            'complexity_scores': [],
            'response_quality': []
        })

    def get_domain_from_function(self, func_name):
        """Map function name to domain category"""
        func_lower = func_name.lower()
        for key, domain in self.domain_mapping.items():
            if key in func_lower:
                return domain
        return 'Other'

    def analyze_csv_performance(self, csv_path):
        """Analyze performance metrics from CSV files"""
        try:
            with open(csv_path, 'r', encoding='utf-8') as f:
                reader = csv.DictReader(f)

                for row in reader:
                    deliverable_id = row.get('deliverable_id', '')
                    comment = row.get('comment', '')
                    prompt = row.get('prompt', '')

                    # Determine domain from prompt content (rough heuristic)
                    domain = self.infer_domain_from_prompt(prompt)

                    # Update performance metrics
                    self.performance_data[domain]['total_calls'] += 1

                    if 'Calls can be parallel' in comment:
                        self.performance_data[domain]['parallel_calls'] += 1
                        self.performance_data[domain]['successful_calls'] += 1
                    else:
                        # Analyze error types
                        if 'are_params_correctly_extracted: no' in comment:
                            self.performance_data[domain]['error_types']['parameter_extraction'] += 1
                        if 'are_all_required_params_included: no' in comment:
                            self.performance_data[domain]['error_types']['missing_params'] += 1
                        if 'are_there_extra_params: yes' in comment:
                            self.performance_data[domain]['error_types']['extra_params'] += 1
                        if 'Hallucinates' in comment:
                            self.performance_data[domain]['error_types']['hallucination'] += 1
                        if 'irrelevant' in comment.lower():
                            self.performance_data[domain]['error_types']['irrelevant_calls'] += 1

                        # Check if it's actually an error or just has annotations
                        has_errors = any(error_indicator in comment for error_indicator in [
                            '_correctly_extracted: no', '_required_params_included: no',
                            '_extra_params: yes', 'Hallucinates', 'irrelevant', 'wrong'
                        ])

                        if has_errors:
                            self.performance_data[domain]['error_calls'] += 1
                        else:
                            self.performance_data[domain]['successful_calls'] += 1

        except Exception as e:
            print(f"Error analyzing CSV {csv_path}: {e}")

    def infer_domain_from_prompt(self, prompt):
        """Infer domain from prompt content using keywords"""
        prompt_lower = prompt.lower()

        # Domain keyword mapping
        if any(word in prompt_lower for word in ['stock', 'finance', 'earnings', 'price', 'investment', 'market']):
            return 'Business & Finance'
        elif any(word in prompt_lower for word in ['weather', 'temperature', 'forecast', 'climate']):
            return 'Weather & Environment'
        elif any(word in prompt_lower for word in ['hotel', 'booking', 'travel', 'flight', 'airport']):
            return 'Travel & Transportation'
        elif any(word in prompt_lower for word in ['music', 'song', 'youtube', 'video', 'spotify', 'soundcloud']):
            return 'Entertainment & Music'
        elif any(word in prompt_lower for word in ['translate', 'language', 'sentiment', 'grammar', 'text']):
            return 'Language & Communication'
        elif any(word in prompt_lower for word in ['news', 'article', 'movie', 'film', 'actor', 'imdb']):
            return 'News & Media'
        elif any(word in prompt_lower for word in ['job', 'employment', 'career', 'salary', 'work']):
            return 'Business & Finance'
        elif any(word in prompt_lower for word in ['exercise', 'fitness', 'workout', 'health', 'sports']):
            return 'Sports & Health'
        elif any(word in prompt_lower for word in ['number', 'fact', 'trivia', 'year', 'math']):
            return 'Science & Math'
        elif any(word in prompt_lower for word in ['search', 'google', 'find', 'look']):
            return 'Search & Utilities'
        elif any(word in prompt_lower for word in ['social', 'facebook', 'twitter', 'instagram', 'whatsapp']):
            return 'Social & Communication'
        elif any(word in prompt_lower for word in ['horoscope', 'astrology', 'zodiac', 'sign']):
            return 'Astrology & Lifestyle'
        else:
            return 'Other'

    def analyze_json_performance(self, json_path):
        """Analyze performance from JSON tool call data"""
        try:
            with open(json_path, 'r', encoding='utf-8') as f:
                # Read in chunks to handle large files
                content = f.read(50*1024*1024)  # 50MB limit
                data = json.loads(content)

            for item in data[:500]:  # Analyze first 500 items
                if 'messages' in item:
                    domains_in_conversation = set()
                    tools_in_conversation = []

                    for message in item['messages']:
                        if message.get('role') == 'assistant' and 'tool_calls' in message:
                            for tool_call in message['tool_calls']:
                                if 'function' in tool_call and 'name' in tool_call['function']:
                                    func_name = tool_call['function']['name']
                                    domain = self.get_domain_from_function(func_name)
                                    domains_in_conversation.add(domain)
                                    tools_in_conversation.append(func_name)

                                    self.performance_data[domain]['tools_used'].add(func_name)

                    # Assess complexity based on number of tools and domains
                    complexity = len(tools_in_conversation) + len(domains_in_conversation)

                    for domain in domains_in_conversation:
                        self.performance_data[domain]['complexity_scores'].append(complexity)

        except Exception as e:
            print(f"Error analyzing JSON {json_path}: {e}")

    def calculate_performance_metrics(self):
        """Calculate comprehensive performance metrics for each domain"""
        results = {}

        for domain, data in self.performance_data.items():
            total = data['total_calls']
            if total == 0:
                continue

            success_rate = (data['successful_calls'] / total) * 100
            parallel_rate = (data['parallel_calls'] / total) * 100
            error_rate = (data['error_calls'] / total) * 100

            # Calculate average complexity
            avg_complexity = sum(data['complexity_scores']) / len(data['complexity_scores']) if data['complexity_scores'] else 0

            # Error distribution
            error_distribution = {}
            total_errors = sum(data['error_types'].values())
            for error_type, count in data['error_types'].items():
                error_distribution[error_type] = {
                    'count': count,
                    'percentage': (count / total_errors * 100) if total_errors > 0 else 0
                }

            results[domain] = {
                'domain_name': domain,
                'total_tasks': total,
                'success_rate': round(success_rate, 2),
                'parallel_execution_rate': round(parallel_rate, 2),
                'error_rate': round(error_rate, 2),
                'average_complexity': round(avg_complexity, 2),
                'unique_tools': len(data['tools_used']),
                'tool_list': list(data['tools_used']),
                'error_patterns': error_distribution,
                'performance_grade': self.calculate_grade(success_rate),
                'effectiveness_score': self.calculate_effectiveness(success_rate, parallel_rate, avg_complexity)
            }

        return results

    def calculate_grade(self, success_rate):
        """Calculate performance grade based on success rate"""
        if success_rate >= 95:
            return 'A+'
        elif success_rate >= 90:
            return 'A'
        elif success_rate >= 85:
            return 'B+'
        elif success_rate >= 80:
            return 'B'
        elif success_rate >= 75:
            return 'C+'
        elif success_rate >= 70:
            return 'C'
        else:
            return 'D'

    def calculate_effectiveness(self, success_rate, parallel_rate, complexity):
        """Calculate overall effectiveness score"""
        # Weighted score: success (50%), parallel execution (30%), complexity handling (20%)
        return round((success_rate * 0.5) + (parallel_rate * 0.3) + (min(complexity * 10, 100) * 0.2), 2)

    def generate_dashboard_data(self):
        """Generate React-compatible data structure for dashboard"""
        performance_metrics = self.calculate_performance_metrics()

        # Sort domains by effectiveness score
        sorted_domains = sorted(performance_metrics.items(), key=lambda x: x[1]['effectiveness_score'], reverse=True)

        dashboard_data = {
            'metadata': {
                'generated_at': datetime.now().isoformat(),
                'total_domains': len(performance_metrics),
                'data_source': 'Isaac Emerald FineTuning Project',
                'analysis_version': '1.0'
            },
            'overview': {
                'total_tasks_analyzed': sum(data['total_tasks'] for data in performance_metrics.values()),
                'average_success_rate': round(sum(data['success_rate'] for data in performance_metrics.values()) / len(performance_metrics), 2),
                'best_performing_domain': sorted_domains[0][0] if sorted_domains else None,
                'most_challenging_domain': sorted_domains[-1][0] if sorted_domains else None
            },
            'domain_performance': {
                domain: metrics for domain, metrics in sorted_domains
            },
            'cross_domain_comparison': {
                'success_rates': {domain: data['success_rate'] for domain, data in performance_metrics.items()},
                'parallel_execution_rates': {domain: data['parallel_execution_rate'] for domain, data in performance_metrics.items()},
                'error_rates': {domain: data['error_rate'] for domain, data in performance_metrics.items()},
                'effectiveness_scores': {domain: data['effectiveness_score'] for domain, data in performance_metrics.items()},
                'complexity_scores': {domain: data['average_complexity'] for domain, data in performance_metrics.items()}
            },
            'error_analysis': {
                'by_domain': {
                    domain: data['error_patterns'] for domain, data in performance_metrics.items() if data['error_patterns']
                },
                'global_patterns': self.get_global_error_patterns(performance_metrics)
            },
            'tool_effectiveness': {
                'by_domain': {
                    domain: {
                        'unique_tools': data['unique_tools'],
                        'tools_per_task': round(data['unique_tools'] / data['total_tasks'], 2) if data['total_tasks'] > 0 else 0,
                        'top_tools': data['tool_list'][:5]
                    } for domain, data in performance_metrics.items()
                }
            },
            'recommendations': self.generate_recommendations(performance_metrics)
        }

        return dashboard_data

    def get_global_error_patterns(self, performance_metrics):
        """Aggregate error patterns across all domains"""
        global_errors = defaultdict(int)
        for domain_data in performance_metrics.values():
            for error_type, error_data in domain_data['error_patterns'].items():
                global_errors[error_type] += error_data['count']

        total_errors = sum(global_errors.values())
        return {
            error_type: {
                'count': count,
                'percentage': round((count / total_errors * 100), 2) if total_errors > 0 else 0
            } for error_type, count in global_errors.items()
        }

    def generate_recommendations(self, performance_metrics):
        """Generate improvement recommendations based on analysis"""
        recommendations = []

        # Find domains with high error rates
        high_error_domains = [domain for domain, data in performance_metrics.items() if data['error_rate'] > 20]
        if high_error_domains:
            recommendations.append({
                'type': 'improvement',
                'priority': 'high',
                'title': 'Address High Error Rates',
                'description': f"Focus on improving parameter handling in: {', '.join(high_error_domains)}",
                'domains': high_error_domains
            })

        # Find domains with low parallel execution
        low_parallel_domains = [domain for domain, data in performance_metrics.items() if data['parallel_execution_rate'] < 50]
        if low_parallel_domains:
            recommendations.append({
                'type': 'optimization',
                'priority': 'medium',
                'title': 'Optimize Parallel Execution',
                'description': f"Improve parallel tool calling in: {', '.join(low_parallel_domains)}",
                'domains': low_parallel_domains
            })

        # Find best performing domains for learning
        best_domains = sorted(performance_metrics.items(), key=lambda x: x[1]['effectiveness_score'], reverse=True)[:3]
        recommendations.append({
            'type': 'best_practice',
            'priority': 'info',
            'title': 'Learn from Top Performers',
            'description': f"Study successful patterns from: {', '.join([d[0] for d in best_domains])}",
            'domains': [d[0] for d in best_domains]
        })

        return recommendations

def main():
    """Main execution function"""
    base_path = "/home/anishehta/agenticquality/projectanalysis-moe/Isaac_Emerald_FineTuning_Delivery"
    analyzer = CrossDomainPerformanceAnalyzer(base_path)

    # Analyze CSV performance data
    csv_files = [
        f"{base_path}/Isaac_Emerald_FineTuning_Delivery/20240117_Emerald_Tool Use/2023_2024_Rework/2023/202405_0701_Batch 1_2/00_From_Client/_DNU/20240710_rework0710_Results.csv",
        f"{base_path}/Isaac_Emerald_FineTuning_Delivery/20240117_Emerald_Tool Use/2023_2024_Rework/2023/202405_0701_Batch 1_2/00_From_Client/_DNU/rework0701.csv"
    ]

    for csv_file in csv_files:
        if os.path.exists(csv_file):
            print(f"Analyzing CSV: {csv_file}")
            analyzer.analyze_csv_performance(csv_file)

    # Analyze JSON tool call data
    json_files = [
        f"{base_path}/Isaac_Emerald_FineTuning_Delivery/20240117_Emerald_Tool Use/2023_2024_Rework/2023/202405_0701_Batch 1_2/01_Execution/02_Post-process/Re-work 2023 1.json"
    ]

    for json_file in json_files:
        if os.path.exists(json_file):
            print(f"Analyzing JSON: {json_file}")
            analyzer.analyze_json_performance(json_file)

    # Generate dashboard data
    dashboard_data = analyzer.generate_dashboard_data()

    # Save results
    output_file = "/home/anishehta/agenticquality-team/cross_domain_performance_data.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(dashboard_data, f, indent=2, ensure_ascii=False)

    print(f"Dashboard data saved to: {output_file}")
    return dashboard_data

if __name__ == "__main__":
    results = main()
    print(json.dumps(results, indent=2)[:2000] + "..." if len(json.dumps(results)) > 2000 else json.dumps(results, indent=2))