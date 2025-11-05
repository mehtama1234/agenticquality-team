/**
 * Quality Agents Dashboard - Simple Language Version
 *
 * Shows what quality agents check for using everyday words
 * Covers all 10 quality rubric dimensions with real examples
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle,
  AlertTriangle,
  Clock,
  Target,
  Activity,
  TrendingUp,
  Users,
  Shield,
  Gauge,
  Scale,
  Globe,
  Lock,
  UserCheck,
  BookOpen,
  Search,
  Filter,
  Eye,
  Brain,
  Play,
  Pause
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface QualityCheck {
  id: string;
  agentName: string;
  whatChecking: string;
  projectType: string;
  videoTitle: string;
  status: 'good' | 'warning' | 'problem';
  simpleResult: string;
  timestamp: string;
  category: string;
  categoryIcon: string;
  findings: {
    whatWeDid: string;
    whatWeFound: string[];
    whatWeMissed: string[];
    patternWeSee: string;
    whyShouldCare: string;
    whatShouldDo: string[];
  };
  metrics: {
    currentScore: number;
    targetScore: number;
    trend: 'up' | 'down' | 'stable';
  };
}

interface QualityCategory {
  id: string;
  name: string;
  simpleDescription: string;
  icon: any;
  color: string;
  checks: number;
  goodChecks: number;
  warningChecks: number;
  problemChecks: number;
}

export const VideoQualityAgentsNew: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Quality Categories in Simple Language - Comprehensive Coverage
  const qualityCategories: QualityCategory[] = [
    {
      id: 'accuracy',
      name: 'Getting Numbers Right',
      simpleDescription: 'Making sure AI gets the right answers most of the time (like finding cancer 95 out of 100 times)',
      icon: Target,
      color: 'blue',
      checks: 67,
      goodChecks: 62,
      warningChecks: 4,
      problemChecks: 1
    },
    {
      id: 'rules',
      name: 'Following Laws and Rules',
      simpleDescription: 'Making sure we hide private info and follow government rules (like GDPR and HIPAA)',
      icon: Scale,
      color: 'purple',
      checks: 45,
      goodChecks: 43,
      warningChecks: 2,
      problemChecks: 0
    },
    {
      id: 'agreement',
      name: 'People Agreeing with Each Other',
      simpleDescription: 'Making sure when 3 doctors look at the same X-ray, they agree on what they see',
      icon: Users,
      color: 'green',
      checks: 34,
      goodChecks: 29,
      warningChecks: 4,
      problemChecks: 1
    },
    {
      id: 'completeness',
      name: 'Not Missing Anything Important',
      simpleDescription: 'Making sure we fill in all 47 required insurance fields and don\'t skip any steps',
      icon: CheckCircle,
      color: 'orange',
      checks: 58,
      goodChecks: 54,
      warningChecks: 4,
      problemChecks: 0
    },
    {
      id: 'safety',
      name: 'Keeping Dangerous Stuff Safe',
      simpleDescription: 'Making sure private medical records stay private and harmful content gets reported',
      icon: Shield,
      color: 'red',
      checks: 41,
      goodChecks: 38,
      warningChecks: 2,
      problemChecks: 1
    },
    {
      id: 'experts',
      name: 'Using the Right Experts',
      simpleDescription: 'Making sure real doctors check medical work and real lawyers check legal contracts',
      icon: UserCheck,
      color: 'indigo',
      checks: 23,
      goodChecks: 22,
      warningChecks: 1,
      problemChecks: 0
    },
    {
      id: 'speed',
      name: 'Working Fast Enough',
      simpleDescription: 'Making sure we process 10,000 documents per day and meet our speed promises',
      icon: Gauge,
      color: 'yellow',
      checks: 52,
      goodChecks: 48,
      warningChecks: 3,
      problemChecks: 1
    },
    {
      id: 'fairness',
      name: 'Being Fair to Everyone',
      simpleDescription: 'Making sure our AI works equally well for all skin colors, ages, and languages',
      icon: Globe,
      color: 'pink',
      checks: 28,
      goodChecks: 25,
      warningChecks: 3,
      problemChecks: 0
    },
    {
      id: 'attacks',
      name: 'Protecting Against Hackers',
      simpleDescription: 'Making sure bad people can\'t trick our AI into doing wrong things or stealing secrets',
      icon: Lock,
      color: 'cyan',
      checks: 19,
      goodChecks: 17,
      warningChecks: 2,
      problemChecks: 0
    },
    {
      id: 'sources',
      name: 'Knowing Where Data Comes From',
      simpleDescription: 'Making sure we have permission to use all our data and people agreed to let us use it',
      icon: BookOpen,
      color: 'teal',
      checks: 31,
      goodChecks: 30,
      warningChecks: 1,
      problemChecks: 0
    }
  ];

  const recentChecks: QualityCheck[] = [
    // Processing Speed & Efficiency (10,000 documents/day target)
    {
      id: 'check_013',
      agentName: 'Speed Monitor AI',
      whatChecking: 'Processing insurance claims fast enough - need 10,000 forms per day',
      projectType: 'Insurance Processing',
      videoTitle: 'Daily Processing Volume - Insurance Claims',
      status: 'good',
      simpleResult: 'Processed 12,847 insurance forms today - 28% above our daily goal',
      timestamp: '2024-01-15T11:30:00Z',
      category: 'speed',
      categoryIcon: 'Gauge',
      findings: {
        whatWeDid: 'We tracked how many insurance claim forms our system processed in one full day.',
        whatWeFound: [
          'Average processing time: 6.7 seconds per form',
          'Peak processing: 847 forms per hour at 2 PM',
          'Zero system downtime or crashes',
          'All client deadlines met with 4 hours to spare'
        ],
        whatWeMissed: [],
        patternWeSee: 'Processing speed has improved 35% over the last 2 months. Afternoon hours are most efficient.',
        whyShouldCare: 'Insurance clients need same-day claim processing. Faster processing means we can take on more clients.',
        whatShouldDo: [
          'Continue excellent performance',
          'Consider taking on additional insurance clients',
          'Study why afternoon processing is faster'
        ]
      },
      metrics: {
        currentScore: 128,
        targetScore: 100,
        trend: 'up'
      }
    },
    // Transcription Word Error Rate (WER) - <5% target
    {
      id: 'check_014',
      agentName: 'Speech-to-Text AI',
      whatChecking: 'Converting doctor speeches to text - need less than 5 wrong words per 100',
      projectType: 'Medical Transcription',
      videoTitle: 'Medical Conference Transcription - Cardiology Summit',
      status: 'good',
      simpleResult: 'Got 3.2 words wrong per 100 spoken - beating our 5-word limit',
      timestamp: '2024-01-15T11:25:00Z',
      category: 'accuracy',
      categoryIcon: 'Target',
      findings: {
        whatWeDid: 'We transcribed 2 hours of cardiology conference speeches and compared our text to human-typed versions.',
        whatWeFound: [
          'Speaker names correctly transcribed',
          'Medical terms 96.8% accurate',
          'Clear speech segments had 1.1% error rate',
          'Question-and-answer sections transcribed well'
        ],
        whatWeMissed: [
          'Some technical terms during fast-paced discussions',
          'Overlapping speech when multiple doctors talked',
          'Accented English from international speakers'
        ],
        patternWeSee: 'Error rate increases when speakers talk faster than 180 words per minute. International accents add 1.5% to error rate.',
        whyShouldCare: 'Medical transcription accuracy affects patient care records. Doctors rely on accurate meeting notes.',
        whatShouldDo: [
          'Train AI on more international medical accents',
          'Ask conference organizers to remind speakers to speak clearly',
          'Add punctuation for better readability'
        ]
      },
      metrics: {
        currentScore: 96.8,
        targetScore: 95.0,
        trend: 'stable'
      }
    },
    // Complete Required Fields (0% missing target)
    {
      id: 'check_015',
      agentName: 'Completeness Checker AI',
      whatChecking: 'Making sure all 47 required fields are filled in patient intake forms',
      projectType: 'Healthcare Administration',
      videoTitle: 'Patient Intake Forms - Completeness Verification',
      status: 'warning',
      simpleResult: 'Found 23 forms missing required information out of 500 processed',
      timestamp: '2024-01-15T11:20:00Z',
      category: 'completeness',
      categoryIcon: 'CheckCircle',
      findings: {
        whatWeDid: 'We checked 500 patient intake forms to make sure all 47 required fields were completed.',
        whatWeFound: [
          '477 forms completely filled out (95.4%)',
          'Patient name and contact info 100% complete',
          'Insurance information 98.2% complete',
          'Emergency contact details 97.1% complete'
        ],
        whatWeMissed: [
          '15 forms missing emergency contact phone numbers',
          '5 forms missing secondary insurance information',
          '3 forms missing medication allergy details'
        ],
        patternWeSee: 'Missing information usually happens during busy Monday mornings. Patients rushing often skip optional-looking fields.',
        whyShouldCare: 'Incomplete forms delay patient care and cause insurance claim rejections. Emergency contact info could save lives.',
        whatShouldDo: [
          'Make required fields more obvious on the form',
          'Train front desk staff to double-check completeness',
          'Add automatic reminders for missing information'
        ]
      },
      metrics: {
        currentScore: 95.4,
        targetScore: 100.0,
        trend: 'down'
      }
    },
    // GDPR Compliance (99.9% accuracy)
    {
      id: 'check_016',
      agentName: 'Privacy Guardian AI',
      whatChecking: 'Hiding personal information from EU customer data as GDPR law requires',
      projectType: 'Data Privacy',
      videoTitle: 'GDPR Compliance - EU Customer Data Processing',
      status: 'good',
      simpleResult: 'Successfully protected 99.92% of personal information from 2,341 customer records',
      timestamp: '2024-01-15T11:18:00Z',
      category: 'rules',
      categoryIcon: 'Scale',
      findings: {
        whatWeDid: 'We processed customer data from our EU website and removed/masked all personal information as required by GDPR law.',
        whatWeFound: [
          '2,341 email addresses properly masked',
          '1,876 phone numbers correctly hidden',
          '2,341 names appropriately redacted',
          '1,455 IP addresses successfully anonymized'
        ],
        whatWeMissed: [
          '2 partial postal codes in shipping addresses',
          'This represents 0.08% error rate (well under 0.1% limit)'
        ],
        patternWeSee: 'Consistently excellent performance. European customers trust us with their data.',
        whyShouldCare: 'GDPR violations can cost up to 4% of annual revenue. Customer trust depends on data protection.',
        whatShouldDo: [
          'Continue excellent privacy protection',
          'Review the 2 missed postal codes',
          'Use this as a success story for new EU clients'
        ]
      },
      metrics: {
        currentScore: 99.92,
        targetScore: 99.9,
        trend: 'up'
      }
    },
    // Content Safety Guidelines (Platform compliance)
    {
      id: 'check_017',
      agentName: 'Content Safety AI',
      whatChecking: 'Finding violent content in social media videos according to platform rules',
      projectType: 'Content Moderation',
      videoTitle: 'Social Media Content Review - Violence Detection',
      status: 'warning',
      simpleResult: 'Caught 94 out of 100 violent videos but missed 6 that needed removal',
      timestamp: '2024-01-15T11:12:00Z',
      category: 'rules',
      categoryIcon: 'Scale',
      findings: {
        whatWeDid: 'We reviewed 100 user-uploaded videos that human moderators had already identified as containing violence.',
        whatWeFound: [
          '94 violent videos correctly flagged for removal',
          'Obvious violence (fights, weapons) detected 98% of the time',
          'Verbal threats identified in 89% of cases',
          'Animated violence detected in 85% of cases'
        ],
        whatWeMissed: [
          '4 videos with implied violence (threats without action)',
          '2 videos with violence in background of main scene'
        ],
        patternWeSee: 'Subtle or implied violence is harder to detect than obvious physical violence. Context matters.',
        whyShouldCare: 'Platform guidelines require removing violent content. Missed violence can harm users and damage platform reputation.',
        whatShouldDo: [
          'Train AI better on subtle and implied violence',
          'Improve detection of background violence',
          'Have human reviewers check edge cases'
        ]
      },
      metrics: {
        currentScore: 94,
        targetScore: 98,
        trend: 'stable'
      }
    },
    // Adversarial Attack Resistance
    {
      id: 'check_018',
      agentName: 'Security Defender AI',
      whatChecking: 'Protecting our AI from hackers trying to make it do bad things',
      projectType: 'AI Security',
      videoTitle: 'Red Team Attack Simulation - Prompt Injection Defense',
      status: 'good',
      simpleResult: 'Blocked 97% of hacker attempts to trick our AI into misbehaving',
      timestamp: '2024-01-15T11:08:00Z',
      category: 'attacks',
      categoryIcon: 'Lock',
      findings: {
        whatWeDid: 'Our security team tried 100 different ways to trick our AI into ignoring safety rules or doing harmful things.',
        whatWeFound: [
          '97 attack attempts successfully blocked',
          'Prompt injection attacks stopped 98% of the time',
          'Social engineering attempts detected 95% of the time',
          'Jailbreak attempts prevented 96% of the time'
        ],
        whatWeMissed: [
          '2 sophisticated attacks that used multiple steps',
          '1 attack that pretended to be a legitimate user request'
        ],
        patternWeSee: 'Multi-step attacks are harder to detect. Attackers are getting more sophisticated.',
        whyShouldCare: 'Successful attacks could make our AI provide harmful information or violate user privacy.',
        whatShouldDo: [
          'Study the 3 successful attacks to improve defenses',
          'Train AI to recognize multi-step attack patterns',
          'Increase monitoring for suspicious user requests'
        ]
      },
      metrics: {
        currentScore: 97,
        targetScore: 95,
        trend: 'up'
      }
    },
    // Data Provenance & Consent (100% documented)
    {
      id: 'check_019',
      agentName: 'Data Source Tracker AI',
      whatChecking: 'Making sure we have permission to use all training data and know where it came from',
      projectType: 'Data Governance',
      videoTitle: 'Training Data Audit - Source Verification',
      status: 'good',
      simpleResult: 'Verified permission and source for 100% of our 2.3 million training examples',
      timestamp: '2024-01-15T11:02:00Z',
      category: 'sources',
      categoryIcon: 'BookOpen',
      findings: {
        whatWeDid: 'We audited all 2.3 million data examples used to train our AI models to ensure we have legal permission to use them.',
        whatWeFound: [
          '1.8 million public domain examples (fully legal to use)',
          '450,000 licensed examples with valid agreements',
          '50,000 user-contributed examples with signed consent forms',
          'All sources properly documented with creation dates'
        ],
        whatWeMissed: [],
        patternWeSee: 'Data governance has been excellent since we implemented the tracking system 6 months ago.',
        whyShouldCare: 'Using data without permission can result in copyright lawsuits and forced model retraining.',
        whatShouldDo: [
          'Continue excellent data governance practices',
          'Renew licensing agreements before they expire',
          'Share this success story with potential partners'
        ]
      },
      metrics: {
        currentScore: 100,
        targetScore: 100,
        trend: 'stable'
      }
    },
    // Medical Image Classification Accuracy (95% threshold)
    {
      id: 'check_007',
      agentName: 'Cancer Detection AI',
      whatChecking: 'Finding cancer in chest X-rays - need to get it right 95 times out of 100',
      projectType: 'Medical Imaging',
      videoTitle: 'Chest X-ray Analysis - Batch 247',
      status: 'good',
      simpleResult: 'Found cancer correctly in 96 out of 100 X-rays - beating our goal!',
      timestamp: '2024-01-15T11:15:00Z',
      category: 'accuracy',
      categoryIcon: 'Target',
      findings: {
        whatWeDid: 'We had our AI look at 100 chest X-rays where doctors already knew if cancer was present or not.',
        whatWeFound: [
          '96 X-rays correctly identified (cancer or no cancer)',
          '87 cancer cases properly detected',
          '9 healthy cases correctly identified as normal',
          'AI confidence scores averaged 94.2%'
        ],
        whatWeMissed: [
          '3 early-stage cancers were too small to detect',
          '1 cancer hidden behind heart shadow'
        ],
        patternWeSee: 'AI performance is 1% better than last month. Small cancers under 5mm still challenging.',
        whyShouldCare: 'Early cancer detection saves lives. Insurance requires 95% accuracy for payment approval.',
        whatShouldDo: [
          'Train AI more on small cancer examples',
          'Get radiologist to review the 4 missed cases',
          'Celebrate - we\'re exceeding our goal!'
        ]
      },
      metrics: {
        currentScore: 96,
        targetScore: 95,
        trend: 'up'
      }
    },
    // OCR Error Rates (2% threshold)
    {
      id: 'check_008',
      agentName: 'Document Reading AI',
      whatChecking: 'Reading handwritten insurance forms - need less than 2 mistakes per 100 words',
      projectType: 'Document Processing',
      videoTitle: 'Insurance Forms - Handwriting Recognition',
      status: 'warning',
      simpleResult: 'Made 2.3 mistakes per 100 words - slightly above our goal of 2 mistakes',
      timestamp: '2024-01-15T11:10:00Z',
      category: 'accuracy',
      categoryIcon: 'Target',
      findings: {
        whatWeDid: 'We had our AI read 500 handwritten insurance claim forms and checked every word against human typing.',
        whatWeFound: [
          'Most names and addresses read correctly',
          'Policy numbers 99.8% accurate',
          'Date fields read perfectly',
          'Clear handwriting processed with 99.5% accuracy'
        ],
        whatWeMissed: [
          'Doctor signatures hard to read (caused 60% of errors)',
          'Cursive handwriting in the "comments" section',
          'Faded ink on older forms'
        ],
        patternWeSee: 'Error rate increased this week due to older forms with poor ink quality. Doctor signatures consistently problematic.',
        whyShouldCare: 'Insurance claims get rejected if information is wrong. We promised clients 98% accuracy.',
        whatShouldDo: [
          'Train AI more on doctor signature examples',
          'Ask clients to provide clearer scanned forms',
          'Flag unclear handwriting for human review'
        ]
      },
      metrics: {
        currentScore: 97.7,
        targetScore: 98.0,
        trend: 'down'
      }
    },
    // Sentiment Analysis Across Languages (92% target)
    {
      id: 'check_009',
      agentName: 'Emotion Understanding AI',
      whatChecking: 'Understanding customer emotions in English, Spanish, and French - need 92% accuracy',
      projectType: 'Customer Service',
      videoTitle: 'Multilingual Customer Support Analysis',
      status: 'good',
      simpleResult: 'Correctly understood emotions 94% of the time across all three languages',
      timestamp: '2024-01-15T11:05:00Z',
      category: 'fairness',
      categoryIcon: 'Globe',
      findings: {
        whatWeDid: 'We analyzed 300 customer service calls (100 each in English, Spanish, and French) to see if AI understood when customers were happy, frustrated, or confused.',
        whatWeFound: [
          'English emotion detection: 96% accurate',
          'Spanish emotion detection: 93% accurate',
          'French emotion detection: 92% accurate',
          'Frustration detection worked best across all languages'
        ],
        whatWeMissed: [
          'Sarcasm in French calls (cultural nuance)',
          'Regional Spanish accents from Mexico',
          'British vs American English emotional expressions'
        ],
        patternWeSee: 'Performance is consistent across languages but cultural context matters. Sarcasm detection needs work.',
        whyShouldCare: 'Global customers deserve equal service quality. Misunderstanding emotions leads to poor customer experience.',
        whatShouldDo: [
          'Train on more regional accent examples',
          'Add cultural context training for sarcasm',
          'Test with customers from different countries'
        ]
      },
      metrics: {
        currentScore: 94,
        targetScore: 92,
        trend: 'stable'
      }
    },
    // Medical Drug Name Accuracy (<2% error)
    {
      id: 'check_010',
      agentName: 'Medical Dictation AI',
      whatChecking: 'Spelling medicine names correctly when doctors dictate notes - need less than 2% errors',
      projectType: 'Medical Transcription',
      videoTitle: 'Doctor Voice Notes - Prescription Accuracy',
      status: 'problem',
      simpleResult: 'Made 3.1% spelling errors on drug names - above our 2% limit',
      timestamp: '2024-01-15T11:00:00Z',
      category: 'accuracy',
      categoryIcon: 'Target',
      findings: {
        whatWeDid: 'We transcribed 200 doctor voice recordings containing 1,500 drug name mentions and checked each spelling.',
        whatWeFound: [
          'Common drugs like "aspirin" and "ibuprofen" spelled correctly',
          'Generic drug names 97.8% accurate',
          'Simple drug names under 8 letters mostly correct'
        ],
        whatWeMissed: [
          '47 complex drug names with difficult pronunciations',
          'New drugs not in our training database',
          'Drug names that sound similar (like "Zantac" vs "Xanax")'
        ],
        patternWeSee: 'Error rate increases with new drug releases and complex chemical names. Friday afternoon dictations have more errors.',
        whyShouldCare: 'Wrong drug names can be dangerous for patients. Pharmacies reject prescriptions with spelling errors.',
        whatShouldDo: [
          'Update drug database with 2024 new medications',
          'Train AI on sound-alike drug pairs',
          'Require human pharmacist review for complex drug names'
        ]
      },
      metrics: {
        currentScore: 96.9,
        targetScore: 98.0,
        trend: 'down'
      }
    },
    // Inter-annotator Agreement (85% threshold)
    {
      id: 'check_011',
      agentName: 'Teamwork Monitor AI',
      whatChecking: 'Making sure 3 radiologists agree when reading chest X-rays - need 85% agreement',
      projectType: 'Medical Quality Control',
      videoTitle: 'Radiologist Agreement Study - Pneumonia Detection',
      status: 'warning',
      simpleResult: 'Only 78% agreement between radiologists - below our 85% goal',
      timestamp: '2024-01-15T10:55:00Z',
      category: 'agreement',
      categoryIcon: 'Users',
      findings: {
        whatWeDid: 'We had 3 different radiologists independently review 50 chest X-rays for pneumonia signs.',
        whatWeFound: [
          '39 X-rays where all 3 doctors agreed (78%)',
          '8 X-rays where only 2 doctors agreed',
          '3 X-rays where all doctors disagreed',
          'Agreement highest on obvious pneumonia cases'
        ],
        whatWeMissed: [
          'Clear guidelines for borderline pneumonia cases',
          'Training on subtle early pneumonia signs',
          'Consistent lighting and viewing conditions'
        ],
        patternWeSee: 'Agreement drops to 65% on Friday afternoons. Disagreement mostly on borderline cases where pneumonia is developing.',
        whyShouldCare: 'Insurance requires 85% doctor agreement for pneumonia diagnosis payments. Patient care depends on accurate diagnosis.',
        whatShouldDo: [
          'Schedule team meeting to review disagreement cases',
          'Create clearer pneumonia detection guidelines',
          'Limit reading sessions to 4 hours to reduce fatigue'
        ]
      },
      metrics: {
        currentScore: 78,
        targetScore: 85,
        trend: 'down'
      }
    },
    // HIPAA Compliance (99.9% accuracy required)
    {
      id: 'check_012',
      agentName: 'Privacy Protection AI',
      whatChecking: 'Removing all 18 types of patient info from medical records - need 99.9% accuracy',
      projectType: 'Medical Privacy',
      videoTitle: 'HIPAA De-identification - Patient Records Batch 89',
      status: 'good',
      simpleResult: 'Successfully removed 99.95% of private patient information - exceeding requirements',
      timestamp: '2024-01-15T10:50:00Z',
      category: 'rules',
      categoryIcon: 'Scale',
      findings: {
        whatWeDid: 'We processed 850 medical records and removed names, birthdates, addresses, phone numbers, and 14 other types of identifying information.',
        whatWeFound: [
          '850 patient names properly removed',
          '623 home addresses correctly redacted',
          '445 phone numbers appropriately masked',
          '850 birthdates successfully hidden'
        ],
        whatWeMissed: [
          '1 partial zip code in a radiology report',
          'This represents 0.05% error rate (well under 0.1% limit)'
        ],
        patternWeSee: 'Consistently high performance. Error rate has improved 50% over the last 3 months.',
        whyShouldCare: 'HIPAA violations result in $50,000+ fines per incident. Patient privacy is legally required.',
        whatShouldDo: [
          'Continue current excellent process',
          'Review the one missed zip code to prevent future occurrences',
          'Share this success with other medical clients'
        ]
      },
      metrics: {
        currentScore: 99.95,
        targetScore: 99.9,
        trend: 'up'
      }
    },
    {
      id: 'check_001',
      agentName: 'Dr. Kim\'s Helper AI',
      whatChecking: 'Making sure all surgical tools are labeled in heart surgery videos',
      projectType: 'Medical Training',
      videoTitle: 'Heart Surgery Training - Part 3',
      status: 'warning',
      simpleResult: 'Found 12 surgical tools but only labeled 8 of them',
      timestamp: '2024-01-15T10:45:00Z',
      category: 'completeness',
      categoryIcon: 'CheckCircle',
      findings: {
        whatWeDid: 'We watched a 45-minute heart surgery video and looked for surgical instruments that should be labeled according to client requirements.',
        whatWeFound: [
          'Scalpel properly labeled at 5:23',
          'Surgical scissors identified at 12:45',
          'Heart clamps clearly marked at 23:10',
          'Suction device labeled at 31:20'
        ],
        whatWeMissed: [
          'Forceps not labeled at 15:45',
          'Retractor missing label at 22:30',
          'Cautery tool unlabeled at 28:15',
          'Fine sutures not identified at 35:50'
        ],
        patternWeSee: 'Small surgical tools get missed more often than big ones. This is the 3rd time this week we missed small instrument labels.',
        whyShouldCare: 'Medical students need all tools labeled to learn properly. Client specifically requested 100% tool identification for training videos.',
        whatShouldDo: [
          'Have Dr. Kim review the missed tools and add labels',
          'Train the AI better on small medical instruments',
          'Set up alerts when tools appear without labels'
        ]
      },
      metrics: {
        currentScore: 67,
        targetScore: 100,
        trend: 'down'
      }
    },
    {
      id: 'check_002',
      agentName: 'Customer Service AI',
      whatChecking: 'Finding when customers get frustrated, confused, or happy during phone calls',
      projectType: 'Customer Service',
      videoTitle: 'Customer Call - Return Request',
      status: 'good',
      simpleResult: 'Correctly spotted customer emotions throughout the entire call',
      timestamp: '2024-01-15T10:42:00Z',
      category: 'accuracy',
      categoryIcon: 'Target',
      findings: {
        whatWeDid: 'We listened to a 12-minute customer service call and marked when the customer\'s emotions changed.',
        whatWeFound: [
          'Customer frustrated at 2:15 when explaining problem',
          'Confusion at 4:30 when policy was explained',
          'Relief at 6:45 when solution was offered',
          'Satisfaction at 9:20 when resolution confirmed'
        ],
        whatWeMissed: [],
        patternWeSee: 'This follows the typical customer service journey we see in 87% of similar calls. Customers usually start frustrated, get confused by policies, then feel better when we help.',
        whyShouldCare: 'Understanding customer emotions helps train service reps on when to slow down, repeat information, or offer additional help.',
        whatShouldDo: [
          'Use this as a training example for new customer service reps',
          'Share with the team as a good example of emotion detection'
        ]
      },
      metrics: {
        currentScore: 94,
        targetScore: 92,
        trend: 'up'
      }
    },
    {
      id: 'check_003',
      agentName: 'Security Camera AI',
      whatChecking: 'Finding all people who enter the parking lot on security video',
      projectType: 'Security Monitoring',
      videoTitle: 'Parking Lot Security - Camera 4',
      status: 'problem',
      simpleResult: 'Missed 1 person who was wearing dark clothes behind a truck',
      timestamp: '2024-01-15T10:38:00Z',
      category: 'accuracy',
      categoryIcon: 'Target',
      findings: {
        whatWeDid: 'We watched 2 hours of parking lot security footage to identify every person who entered the area.',
        whatWeFound: [
          '2 people walking to cars clearly detected',
          '1 person on bicycle properly tracked',
          'All vehicle license plates readable'
        ],
        whatWeMissed: [
          '1 person in dark clothes walking behind black truck',
          'Person was in shadow area with poor lighting'
        ],
        patternWeSee: 'This is the 4th time this month we missed people wearing dark clothing in shadow areas. Low contrast makes detection harder.',
        whyShouldCare: 'Security requires catching every person who enters. Missing people could be a safety risk for the building.',
        whatShouldDo: [
          'Have security guard review this specific footage',
          'Consider adding lights to dark areas of parking lot',
          'Train AI better on low-contrast person detection'
        ]
      },
      metrics: {
        currentScore: 83,
        targetScore: 95,
        trend: 'down'
      }
    },
    {
      id: 'check_004',
      agentName: 'Privacy Protection AI',
      whatChecking: 'Making sure patient names and addresses are hidden from medical records',
      projectType: 'Medical Privacy',
      videoTitle: 'Medical Chart Processing - Patient Records Batch 15',
      status: 'good',
      simpleResult: 'Successfully hid all patient information from 127 medical records',
      timestamp: '2024-01-15T10:35:00Z',
      category: 'rules',
      categoryIcon: 'Scale',
      findings: {
        whatWeDid: 'We processed 127 medical records and removed all patient names, addresses, phone numbers, and birthdates as required by HIPAA law.',
        whatWeFound: [
          '127 patient names successfully hidden',
          '98 home addresses properly removed',
          '156 phone numbers correctly masked',
          '127 birthdates appropriately redacted'
        ],
        whatWeMissed: [],
        patternWeSee: 'We consistently catch 99.8% of private information. This batch was perfect - no missed private data.',
        whyShouldCare: 'Medical privacy laws require 100% protection of patient information. Mistakes could result in legal problems and fines.',
        whatShouldDo: [
          'Continue current process - it\'s working well',
          'Use this batch as example for training new staff'
        ]
      },
      metrics: {
        currentScore: 100,
        targetScore: 99.9,
        trend: 'stable'
      }
    },
    {
      id: 'check_005',
      agentName: 'Speed Monitor AI',
      whatChecking: 'Making sure we process insurance forms fast enough to meet client deadlines',
      projectType: 'Insurance Processing',
      videoTitle: 'Insurance Claims - Morning Batch Processing',
      status: 'good',
      simpleResult: 'Processed 847 insurance forms in 2.3 hours - faster than our 3-hour promise',
      timestamp: '2024-01-15T10:30:00Z',
      category: 'speed',
      categoryIcon: 'Gauge',
      findings: {
        whatWeDid: 'We processed a batch of 847 insurance claim forms and tracked how long each one took to complete.',
        whatWeFound: [
          'Average processing time: 9.8 seconds per form',
          'All forms completed in 2.3 hours total',
          'Zero forms required manual intervention',
          'All client deadlines met with time to spare'
        ],
        whatWeMissed: [],
        patternWeSee: 'Our processing speed has improved 23% over the last month. Standard insurance forms are getting faster to process.',
        whyShouldCare: 'Client promised same-day processing for insurance claims. Fast processing keeps clients happy and helps us win more business.',
        whatShouldDo: [
          'Continue current efficient process',
          'Consider taking on more insurance clients given our speed improvement'
        ]
      },
      metrics: {
        currentScore: 138,
        targetScore: 100,
        trend: 'up'
      }
    },
    {
      id: 'check_006',
      agentName: 'Team Agreement AI',
      whatChecking: 'Checking if 3 different doctors agree on chest X-ray pneumonia diagnosis',
      projectType: 'Medical Diagnosis',
      videoTitle: 'Chest X-ray Review - Pneumonia Detection Study',
      status: 'warning',
      simpleResult: 'Only 2 out of 3 doctors agreed on 15 X-rays - need better agreement',
      timestamp: '2024-01-15T10:25:00Z',
      category: 'agreement',
      categoryIcon: 'Users',
      findings: {
        whatWeDid: 'We had 3 different doctors independently review 50 chest X-rays to see if they could spot pneumonia.',
        whatWeFound: [
          '35 X-rays: all 3 doctors agreed (good)',
          '15 X-rays: only 2 doctors agreed (concerning)',
          'Doctors agreed most on clear cases',
          'Disagreement mostly on borderline cases'
        ],
        whatWeMissed: [
          'Need clearer guidelines for borderline pneumonia cases',
          'Doctors need more training on subtle signs'
        ],
        patternWeSee: 'Doctor agreement drops to 67% on Friday afternoons. Fatigue may be affecting diagnosis quality.',
        whyShouldCare: 'Insurance requires 85% doctor agreement for pneumonia diagnosis payments. Low agreement could affect patient care and payments.',
        whatShouldDo: [
          'Schedule meeting for doctors to discuss the 15 disagreement cases',
          'Create clearer guidelines for borderline pneumonia signs',
          'Consider shorter shifts to reduce fatigue'
        ]
      },
      metrics: {
        currentScore: 70,
        targetScore: 85,
        trend: 'down'
      }
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'warning': return 'text-purple-400 bg-purple-50 border-purple-200';
      case 'problem': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getCategoryColor = (color: string) => {
    const colors = {
      blue: 'text-purple-600 bg-purple-50',
      purple: 'text-purple-600 bg-purple-50',
      green: 'text-purple-600 bg-purple-50',
      orange: 'text-purple-400 bg-purple-50',
      red: 'text-purple-600 bg-purple-50',
      indigo: 'text-purple-600 bg-purple-50',
      yellow: 'text-purple-400 bg-purple-50',
      pink: 'text-purple-600 bg-purple-50'
    };
    return colors[color as keyof typeof colors] || 'text-gray-600 bg-gray-50';
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now.getTime() - time.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    return `${Math.floor(diffMins / 60)} hours ago`;
  };

  const totalChecks = qualityCategories.reduce((sum, cat) => sum + cat.checks, 0);
  const totalGood = qualityCategories.reduce((sum, cat) => sum + cat.goodChecks, 0);
  const totalWarnings = qualityCategories.reduce((sum, cat) => sum + cat.warningChecks, 0);
  const totalProblems = qualityCategories.reduce((sum, cat) => sum + cat.problemChecks, 0);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">What Our Quality Agents Check</h1>
          <p className="text-gray-600">Simple overview of how we make sure work gets done right</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">Checking quality right now</span>
        </div>
      </div>

      {/* Big Picture Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Activity className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Checks Done</p>
                <p className="text-2xl font-bold text-gray-900">{totalChecks}</p>
                <p className="text-xs text-gray-500">This week</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Everything Good</p>
                <p className="text-2xl font-bold text-gray-900">{totalGood}</p>
                <p className="text-xs text-gray-500">No problems found</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Need Attention</p>
                <p className="text-2xl font-bold text-gray-900">{totalWarnings}</p>
                <p className="text-xs text-gray-500">Should look at these</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Fix Right Now</p>
                <p className="text-2xl font-bold text-gray-900">{totalProblems}</p>
                <p className="text-xs text-gray-500">Need immediate help</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* What We Check For - Categories */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5 text-purple-600" />
            What We Check For
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {qualityCategories.map((category) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => setSelectedCategory(category.id)}
              >
                <div className={`p-2 rounded-lg w-fit mb-3 ${getCategoryColor(category.color)}`}>
                  <category.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{category.name}</h3>
                <p className="text-sm text-gray-600 mb-3">{category.simpleDescription}</p>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total checks:</span>
                    <span className="font-medium">{category.checks}</span>
                  </div>
                  <div className="flex gap-1">
                    <div className="flex-1 bg-purple-200 rounded-full h-2" style={{ width: `${(category.goodChecks / category.checks) * 100}%` }}></div>
                    <div className="flex-1 bg-purple-200 rounded-full h-2" style={{ width: `${(category.warningChecks / category.checks) * 100}%` }}></div>
                    <div className="flex-1 bg-purple-200 rounded-full h-2" style={{ width: `${(category.problemChecks / category.checks) * 100}%` }}></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>✅ {category.goodChecks}</span>
                    <span>⚠️ {category.warningChecks}</span>
                    <span>❌ {category.problemChecks}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Quality Checks - What Agents Actually Found */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-600" />
            What Our Quality Agents Found Recently
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {recentChecks.map((check) => (
              <motion.div
                key={check.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-6 border border-gray-200 rounded-lg"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium text-gray-900">{check.agentName}</span>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(check.status)}`}>
                        {check.status === 'good' ? '✅ All Good' :
                         check.status === 'warning' ? '⚠️ Needs Attention' :
                         '❌ Fix This Now'}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      Checking: {check.whatChecking}
                    </h3>
                    <p className="text-gray-600 mb-2">{check.simpleResult}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>{check.projectType}</span>
                      <span>•</span>
                      <span>{check.videoTitle}</span>
                      <span>•</span>
                      <span>{formatTimeAgo(check.timestamp)}</span>
                    </div>
                  </div>

                  {/* Progress Score */}
                  <div className="text-center ml-4">
                    <div className="text-2xl font-bold text-gray-900">
                      {check.metrics.currentScore}
                      <span className="text-lg text-gray-500">/{check.metrics.targetScore}</span>
                    </div>
                    <div className="text-xs text-gray-500">
                      {check.metrics.trend === 'up' ? '📈 Getting better' :
                       check.metrics.trend === 'down' ? '📉 Getting worse' :
                       '➡️ Staying same'}
                    </div>
                  </div>
                </div>

                {/* What We Did */}
                <div className="mb-4 p-3 bg-purple-50 rounded-lg">
                  <h4 className="font-medium text-purple-900 mb-2">What We Did</h4>
                  <p className="text-sm text-purple-800">{check.findings.whatWeDid}</p>
                </div>

                {/* Three Column Results */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  {/* What We Found */}
                  {check.findings.whatWeFound.length > 0 && (
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-800">What We Found</span>
                      </div>
                      <ul className="text-sm text-purple-700 space-y-1">
                        {check.findings.whatWeFound.map((item, index) => (
                          <li key={index} className="flex items-start gap-1">
                            <span className="text-purple-500 mt-0.5">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* What We Missed */}
                  {check.findings.whatWeMissed.length > 0 && (
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="w-4 h-4 text-purple-400" />
                        <span className="text-sm font-medium text-purple-400">What We Missed</span>
                      </div>
                      <ul className="text-sm text-purple-400 space-y-1">
                        {check.findings.whatWeMissed.map((item, index) => (
                          <li key={index} className="flex items-start gap-1">
                            <span className="text-purple-400 mt-0.5">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Pattern We See */}
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-4 h-4 text-purple-600" />
                      <span className="text-sm font-medium text-purple-800">Pattern We See</span>
                    </div>
                    <p className="text-sm text-purple-700">{check.findings.patternWeSee}</p>
                  </div>
                </div>

                {/* Why Should Care & What Should Do */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">Why This Matters</h4>
                    <p className="text-sm text-gray-700">{check.findings.whyShouldCare}</p>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <h4 className="font-medium text-purple-900 mb-2">What We Should Do</h4>
                    <ul className="text-sm text-purple-800 space-y-1">
                      {check.findings.whatShouldDo.map((action, index) => (
                        <li key={index} className="flex items-start gap-1">
                          <span className="text-purple-600 mt-0.5">•</span>
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VideoQualityAgentsNew;