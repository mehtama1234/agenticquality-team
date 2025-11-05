/**
 * Multi-Language Quality Intelligence Dashboard
 *
 * Language-specific quality management building on Botanix Spanglish success
 * Regional dialect validation, code-switching analysis, and cultural context appropriateness
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Brain,
  CheckCircle,
  Clock,
  Edit,
  Flag,
  Globe,
  Languages,
  MapPin,
  MessageSquare,
  PieChart,
  RefreshCw,
  Settings,
  Shield,
  Target,
  TrendingUp,
  TrendingDown,
  Users,
  XCircle,
  Zap,
  Award,
  Book,
  Headphones,
  Mic,
  Music,
  Radio,
  Speaker,
  Volume2,
  VolumeX,
  Hash,
  Percent,
  Timer,
  Calendar,
  Search,
  Filter,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Minus,
  Plus,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  ExternalLink,
  FileText,
  Download,
  Upload,
  Save,
  Share,
  Maximize2,
  Minimize2,
  Grid,
  List,
  RotateCw,
  Sparkles,
  Star,
  Heart,
  ThumbsUp,
  ThumbsDown,
  AlertCircle,
  Info,
  HelpCircle,
  Lightbulb,
  Compass,
  Map,
  Navigation
} from 'lucide-react';
import {
  LineChart as RechartsLineChart,
  Line,
  AreaChart,
  Area,
  BarChart as RechartsBarChart,
  Bar,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ScatterChart,
  Scatter,
  Sankey
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// Language Quality Interfaces
interface LanguageVariantData {
  language: string;
  variant: string;
  region: string;
  totalSentences: number;
  authenticityScore: number;
  qualityScore: number;
  codeSwithingFrequency: number;
  culturalAppropriateness: number;
  grammarAccuracy: number;
  vocabularyRichness: number;
  errorRate: number;
  commonErrors: ErrorCategory[];
}

interface CodeSwitchingMetrics {
  language1: string;
  language2: string;
  switchingFrequency: number;
  naturalness: number;
  balanceScore: number; // how balanced the language mixing is
  contextualAppropriate: number;
  grammarCoherence: number;
  semanticFlow: number;
  examples: CodeSwitchingExample[];
}

interface CodeSwitchingExample {
  original: string;
  translation: string;
  naturalness: number;
  issues?: string[];
  improvements?: string[];
  category: string;
}

interface DialectData {
  dialectName: string;
  region: string;
  authenticityLevel: number;
  commonPhrases: number;
  slangUsage: number;
  grammarVariations: number;
  pronunciationMarkers: number;
  culturalReferences: number;
  generationAccuracy: number; // accuracy for specific age groups
  validationStatus: 'validated' | 'pending' | 'flagged';
}

interface TranslationMetrics {
  sourceLanguage: string;
  targetLanguage: string;
  semanticAccuracy: number;
  culturalNuance: number;
  idiomaticExpression: number;
  technicalTerminology: number;
  contextPreservation: number;
  readabilityScore: number;
  translationTime: number;
  reviewRequired: boolean;
}

interface CulturalContextData {
  contextType: string;
  appropriatenessScore: number;
  regionalVariation: number;
  generationalRelevance: number;
  socialRegister: string; // formal, informal, colloquial
  culturalSensitivity: number;
  offensiveContent: number;
  contextualExamples: string[];
  improvementSuggestions: string[];
}

interface LanguageQualityTrend {
  week: string;
  spanglishAuthenticity: number;
  grammarAccuracy: number;
  codeSwithingQuality: number;
  culturalRelevance: number;
  overallScore: number;
}

export const MultiLanguageQualityIntelligenceDashboard: React.FC = () => {
  const [selectedLanguage, setSelectedLanguage] = useState('spanglish');
  const [selectedRegion, setSelectedRegion] = useState('texas');
  const [selectedTimeRange, setSelectedTimeRange] = useState('30d');
  const [expandedSections, setExpandedSections] = useState<string[]>(['overview']);
  const [showValidationDetails, setShowValidationDetails] = useState(false);

  // Language Variant Data (Based on Botanix Project)
  const languageVariants: LanguageVariantData[] = [
    {
      language: 'Spanglish',
      variant: 'Texas Spanglish',
      region: 'Texas, USA',
      totalSentences: 322,
      authenticityScore: 22.7, // True Spanglish vs Spanish-only from Botanix data
      qualityScore: 95.5, // From Botanix 21/22 success rate
      codeSwithingFrequency: 85.2,
      culturalAppropriateness: 91.3,
      grammarAccuracy: 89.7,
      vocabularyRichness: 87.4,
      errorRate: 5.6, // POV corrections from Botanix
      commonErrors: [
        { type: 'POV Inconsistency', frequency: 11.2, severity: 'medium' },
        { type: 'Punctuation Issues', frequency: 10.9, severity: 'low' },
        { type: 'Grammar Corrections', frequency: 5.0, severity: 'medium' },
        { type: 'Code-switching Enhancement', frequency: 3.7, severity: 'high' }
      ]
    },
    {
      language: 'Spanglish',
      variant: 'California Spanglish',
      region: 'California, USA',
      totalSentences: 156,
      authenticityScore: 34.6,
      qualityScore: 88.2,
      codeSwithingFrequency: 78.9,
      culturalAppropriateness: 85.7,
      grammarAccuracy: 91.3,
      vocabularyRichness: 83.1,
      errorRate: 7.8,
      commonErrors: [
        { type: 'Regional Misalignment', frequency: 15.2, severity: 'high' },
        { type: 'Slang Accuracy', frequency: 12.8, severity: 'medium' }
      ]
    },
    {
      language: 'Spanglish',
      variant: 'Puerto Rico Spanglish',
      region: 'Puerto Rico',
      totalSentences: 98,
      authenticityScore: 41.8,
      qualityScore: 92.1,
      codeSwithingFrequency: 92.3,
      culturalAppropriateness: 94.5,
      grammarAccuracy: 87.6,
      vocabularyRichness: 89.8,
      errorRate: 4.2,
      commonErrors: [
        { type: 'Island Dialect Specificity', frequency: 8.7, severity: 'medium' }
      ]
    }
  ];

  // Code-Switching Metrics (Inspired by Botanix Analysis)
  const codeSwitchingMetrics: CodeSwitchingMetrics[] = [
    {
      language1: 'English',
      language2: 'Spanish',
      switchingFrequency: 1.3, // switches per sentence from Botanix data
      naturalness: 74.5, // Based on Botanix overall quality rate
      balanceScore: 65.8, // English-Spanish balance
      contextualAppropriate: 89.2,
      grammarCoherence: 82.4,
      semanticFlow: 87.1,
      examples: [
        {
          original: "Amigo, I was just chileando with my boys, no need to get all heavy-handed, officer.",
          translation: "Friend, I was just chilling with my boys, no need to get all heavy-handed, officer.",
          naturalness: 95.0,
          category: 'Law Enforcement Context',
          improvements: ['Natural code-switching', 'Appropriate context']
        },
        {
          original: "Calm down, jefe, no estaba haciendo nada, just trying to get out of la gasetería rápido.",
          translation: "Calm down, boss, I was not doing anything, just trying to get out of the gas station quickly.",
          naturalness: 88.5,
          category: 'Daily Interaction',
          improvements: ['Good regional terminology usage']
        },
        {
          original: "I grew up en este bloque, I know everybody aquí so be careful you ain't safe here!",
          translation: "I grew up on this block, I know everyone here, so be careful; you aren't safe here!",
          naturalness: 92.3,
          category: 'Street Context',
          issues: ['Threatening language appropriate for context']
        }
      ]
    }
  ];

  // Dialect Data
  const dialectData: DialectData[] = [
    {
      dialectName: 'Texas Border Spanish',
      region: 'South Texas',
      authenticityLevel: 87.3,
      commonPhrases: 156,
      slangUsage: 78.2,
      grammarVariations: 65.4,
      pronunciationMarkers: 72.8,
      culturalReferences: 91.5,
      generationAccuracy: 83.7,
      validationStatus: 'validated'
    },
    {
      dialectName: 'Mexican-American Slang',
      region: 'Southwest USA',
      authenticityLevel: 82.1,
      commonPhrases: 203,
      slangUsage: 85.6,
      grammarVariations: 59.3,
      pronunciationMarkers: 68.4,
      culturalReferences: 88.9,
      generationAccuracy: 76.2,
      validationStatus: 'validated'
    },
    {
      dialectName: 'Chicano English',
      region: 'California',
      authenticityLevel: 79.8,
      commonPhrases: 134,
      slangUsage: 91.2,
      grammarVariations: 71.6,
      pronunciationMarkers: 84.3,
      culturalReferences: 85.1,
      generationAccuracy: 88.4,
      validationStatus: 'pending'
    }
  ];

  // Translation Quality Metrics
  const translationMetrics: TranslationMetrics[] = [
    {
      sourceLanguage: 'Spanglish',
      targetLanguage: 'Standard English',
      semanticAccuracy: 94.2,
      culturalNuance: 78.6,
      idiomaticExpression: 82.4,
      technicalTerminology: 91.7,
      contextPreservation: 87.9,
      readabilityScore: 89.3,
      translationTime: 3.2,
      reviewRequired: false
    },
    {
      sourceLanguage: 'Spanglish',
      targetLanguage: 'Standard Spanish',
      semanticAccuracy: 91.8,
      culturalNuance: 85.2,
      idiomaticExpression: 79.1,
      technicalTerminology: 88.5,
      contextPreservation: 92.4,
      readabilityScore: 86.7,
      translationTime: 4.1,
      reviewRequired: true
    }
  ];

  // Cultural Context Data
  const culturalContextData: CulturalContextData[] = [
    {
      contextType: 'Law Enforcement',
      appropriatenessScore: 89.2, // Based on Botanix law enforcement context
      regionalVariation: 78.5,
      generationalRelevance: 82.3,
      socialRegister: 'informal',
      culturalSensitivity: 91.7,
      offensiveContent: 8.4, // Controlled profanity for realism
      contextualExamples: [
        'Police interaction scenarios',
        'Traffic violation contexts',
        'Arrest situation language'
      ],
      improvementSuggestions: [
        'Increase regional dialect specificity',
        'Enhance generational accuracy',
        'Improve cultural sensitivity markers'
      ]
    },
    {
      contextType: 'Daily Conversation',
      appropriatenessScore: 92.7,
      regionalVariation: 85.1,
      generationalRelevance: 88.9,
      socialRegister: 'colloquial',
      culturalSensitivity: 94.3,
      offensiveContent: 3.2,
      contextualExamples: [
        'Family interactions',
        'Community conversations',
        'Social gatherings'
      ],
      improvementSuggestions: [
        'Expand vocabulary range',
        'Include more generational markers'
      ]
    }
  ];

  // Quality Trends Over Time
  const qualityTrendData: LanguageQualityTrend[] = [
    { week: 'Week 1', spanglishAuthenticity: 18.2, grammarAccuracy: 82.1, codeSwithingQuality: 71.5, culturalRelevance: 85.3, overallScore: 74.3 },
    { week: 'Week 2', spanglishAuthenticity: 19.8, grammarAccuracy: 84.7, codeSwithingQuality: 73.2, culturalRelevance: 87.1, overallScore: 76.2 },
    { week: 'Week 3', spanglishAuthenticity: 21.1, grammarAccuracy: 86.3, codeSwithingQuality: 75.8, culturalRelevance: 88.9, overallScore: 78.0 },
    { week: 'Week 4', spanglishAuthenticity: 22.7, grammarAccuracy: 89.7, codeSwithingQuality: 78.4, culturalRelevance: 91.3, overallScore: 80.5 }
  ];

  const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  const getQualityColor = (score: number) => {
    if (score >= 90) return 'text-purple-600';
    if (score >= 80) return 'text-purple-600';
    if (score >= 70) return 'text-purple-400';
    return 'text-purple-600';
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'medium': return 'text-purple-400 bg-purple-50 border-purple-200';
      case 'low': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getValidationStatusColor = (status: string) => {
    switch (status) {
      case 'validated': return 'bg-purple-100 text-purple-800';
      case 'pending': return 'bg-purple-100 text-purple-700';
      case 'flagged': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const filteredVariants = languageVariants.filter(variant => {
    if (selectedLanguage !== 'all' && !variant.language.toLowerCase().includes(selectedLanguage.toLowerCase())) return false;
    if (selectedRegion !== 'all' && !variant.region.toLowerCase().includes(selectedRegion.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-teal-500 to-blue-600 rounded-xl">
            <Languages className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Multi-Language Quality Intelligence</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>Language-Specific Quality Management</span>
              <span>•</span>
              <span>Code-Switching Analysis</span>
              <span>•</span>
              <span>Cultural Context Validation</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="all">All Languages</option>
            <option value="spanglish">Spanglish</option>
            <option value="mandarin">Mandarin</option>
            <option value="arabic">Arabic</option>
            <option value="french">French</option>
          </select>

          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="all">All Regions</option>
            <option value="texas">Texas</option>
            <option value="california">California</option>
            <option value="puerto-rico">Puerto Rico</option>
            <option value="mexico">Mexico</option>
          </select>

          <Button
            onClick={() => setShowValidationDetails(!showValidationDetails)}
            variant={showValidationDetails ? 'default' : 'outline'}
            size="sm"
          >
            {showValidationDetails ? <Eye className="w-4 h-4 mr-2" /> : <EyeOff className="w-4 h-4 mr-2" />}
            {showValidationDetails ? 'Hide' : 'Show'} Validation
          </Button>
        </div>
      </div>

      {/* Key Language Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Globe className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Language Variants</p>
                <p className="text-2xl font-bold text-gray-900">
                  {filteredVariants.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Target className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Authenticity</p>
                <p className={`text-2xl font-bold ${getQualityColor(
                  filteredVariants.reduce((sum, v) => sum + v.authenticityScore, 0) / filteredVariants.length
                )}`}>
                  {Math.round(filteredVariants.reduce((sum, v) => sum + v.authenticityScore, 0) / filteredVariants.length)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Quality Score</p>
                <p className={`text-2xl font-bold ${getQualityColor(
                  filteredVariants.reduce((sum, v) => sum + v.qualityScore, 0) / filteredVariants.length
                )}`}>
                  {Math.round(filteredVariants.reduce((sum, v) => sum + v.qualityScore, 0) / filteredVariants.length)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Zap className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Code-Switching</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(codeSwitchingMetrics.reduce((sum, c) => sum + c.switchingFrequency, 0) / codeSwitchingMetrics.length * 10) / 10}/sent
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Heart className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Cultural Relevance</p>
                <p className={`text-2xl font-bold ${getQualityColor(
                  culturalContextData.reduce((sum, c) => sum + c.appropriatenessScore, 0) / culturalContextData.length
                )}`}>
                  {Math.round(culturalContextData.reduce((sum, c) => sum + c.appropriatenessScore, 0) / culturalContextData.length)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Language Variant Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-purple-600" />
            Language Variant Quality Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {filteredVariants.map((variant, index) => (
              <motion.div
                key={`${variant.language}-${variant.variant}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-6 bg-white rounded-lg border hover:shadow-md transition-shadow"
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Globe className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">{variant.variant}</h4>
                      <p className="text-sm text-gray-600">{variant.region} • {variant.totalSentences} sentences</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${getQualityColor(variant.qualityScore)}`}>
                      {variant.qualityScore}%
                    </div>
                    <div className="text-xs text-gray-500">Overall Quality</div>
                  </div>
                </div>

                {/* Quality Metrics Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Authenticity</p>
                    <p className={`text-lg font-bold ${getQualityColor(variant.authenticityScore)}`}>
                      {variant.authenticityScore}%
                    </p>
                    <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                      <div
                        className="bg-purple-500 h-1 rounded-full"
                        style={{ width: `${variant.authenticityScore}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Code-Switching</p>
                    <p className={`text-lg font-bold ${getQualityColor(variant.codeSwithingFrequency)}`}>
                      {variant.codeSwithingFrequency}%
                    </p>
                    <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                      <div
                        className="bg-purple-500 h-1 rounded-full"
                        style={{ width: `${variant.codeSwithingFrequency}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Cultural Fit</p>
                    <p className={`text-lg font-bold ${getQualityColor(variant.culturalAppropriateness)}`}>
                      {variant.culturalAppropriateness}%
                    </p>
                    <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                      <div
                        className="bg-purple-500 h-1 rounded-full"
                        style={{ width: `${variant.culturalAppropriateness}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Grammar</p>
                    <p className={`text-lg font-bold ${getQualityColor(variant.grammarAccuracy)}`}>
                      {variant.grammarAccuracy}%
                    </p>
                    <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                      <div
                        className="bg-purple-500 h-1 rounded-full"
                        style={{ width: `${variant.grammarAccuracy}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Vocabulary</p>
                    <p className={`text-lg font-bold ${getQualityColor(variant.vocabularyRichness)}`}>
                      {variant.vocabularyRichness}%
                    </p>
                    <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                      <div
                        className="bg-purple-500 h-1 rounded-full"
                        style={{ width: `${variant.vocabularyRichness}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Error Rate</p>
                    <p className="text-lg font-bold text-purple-600">
                      {variant.errorRate}%
                    </p>
                    <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                      <div
                        className="bg-purple-500 h-1 rounded-full"
                        style={{ width: `${variant.errorRate}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Common Errors */}
                {variant.commonErrors.length > 0 && (
                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-2">Common Error Categories:</h5>
                    <div className="flex flex-wrap gap-2">
                      {variant.commonErrors.map((error, i) => (
                        <span
                          key={i}
                          className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(error.severity)}`}
                        >
                          {error.type}: {error.frequency}%
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Code-Switching Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-purple-600" />
            Code-Switching Quality Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          {codeSwitchingMetrics.map((metric, index) => (
            <motion.div
              key={`${metric.language1}-${metric.language2}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="mb-6"
            >
              {/* Code-Switching Header */}
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Flag className="w-5 h-5 text-purple-600" />
                  <h4 className="font-bold text-gray-900">
                    {metric.language1} ↔ {metric.language2}
                  </h4>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>{metric.switchingFrequency} switches/sentence</span>
                  <span>•</span>
                  <span className={getQualityColor(metric.naturalness)}>
                    {metric.naturalness}% naturalness
                  </span>
                </div>
              </div>

              {/* Code-Switching Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-600 uppercase tracking-wide">Frequency</p>
                  <p className="text-lg font-bold text-purple-600">{metric.switchingFrequency}</p>
                  <p className="text-xs text-gray-500">per sentence</p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-600 uppercase tracking-wide">Naturalness</p>
                  <p className={`text-lg font-bold ${getQualityColor(metric.naturalness)}`}>
                    {metric.naturalness}%
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-600 uppercase tracking-wide">Balance</p>
                  <p className={`text-lg font-bold ${getQualityColor(metric.balanceScore)}`}>
                    {metric.balanceScore}%
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-600 uppercase tracking-wide">Context</p>
                  <p className={`text-lg font-bold ${getQualityColor(metric.contextualAppropriate)}`}>
                    {metric.contextualAppropriate}%
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-600 uppercase tracking-wide">Grammar</p>
                  <p className={`text-lg font-bold ${getQualityColor(metric.grammarCoherence)}`}>
                    {metric.grammarCoherence}%
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-600 uppercase tracking-wide">Semantic Flow</p>
                  <p className={`text-lg font-bold ${getQualityColor(metric.semanticFlow)}`}>
                    {metric.semanticFlow}%
                  </p>
                </div>
              </div>

              {/* Code-Switching Examples */}
              <div>
                <h5 className="font-medium text-gray-900 mb-3">Real Examples from Botanix Project:</h5>
                <div className="space-y-3">
                  {metric.examples.map((example, i) => (
                    <div key={i} className="p-4 bg-gray-50 rounded-lg border">
                      <div className="flex items-start justify-between mb-2">
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded font-medium">
                          {example.category}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-medium ${getQualityColor(example.naturalness)}`}>
                            {example.naturalness}% natural
                          </span>
                        </div>
                      </div>
                      <blockquote className="text-gray-800 italic border-l-4 border-purple-500 pl-4 mb-2">
                        "{example.original}"
                      </blockquote>
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Translation:</strong> {example.translation}
                      </p>
                      {example.improvements && (
                        <div className="flex flex-wrap gap-1">
                          {example.improvements.map((improvement, j) => (
                            <span key={j} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                              ✓ {improvement}
                            </span>
                          ))}
                        </div>
                      )}
                      {example.issues && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {example.issues.map((issue, j) => (
                            <span key={j} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                              ⚠ {issue}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </CardContent>
      </Card>

      {/* Regional Dialect Validation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Map className="w-5 h-5 text-purple-600" />
            Regional Dialect Validation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dialectData.map((dialect, index) => (
              <motion.div
                key={dialect.dialectName}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-white rounded-lg border"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-medium text-gray-900">{dialect.dialectName}</h4>
                    <p className="text-sm text-gray-600">{dialect.region}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getValidationStatusColor(dialect.validationStatus)}`}>
                      {dialect.validationStatus.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="text-center mb-4">
                  <div className={`text-2xl font-bold ${getQualityColor(dialect.authenticityLevel)}`}>
                    {dialect.authenticityLevel}%
                  </div>
                  <div className="text-xs text-gray-500">Authenticity Level</div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Common Phrases</span>
                    <span className="font-semibold">{dialect.commonPhrases}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Slang Usage</span>
                    <span className="font-semibold">{dialect.slangUsage}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Grammar Variations</span>
                    <span className="font-semibold">{dialect.grammarVariations}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Cultural References</span>
                    <span className="font-semibold">{dialect.culturalReferences}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Generation Accuracy</span>
                    <span className="font-semibold">{dialect.generationAccuracy}%</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        dialect.authenticityLevel >= 85 ? 'bg-purple-500' :
                        dialect.authenticityLevel >= 75 ? 'bg-purple-500' :
                        dialect.authenticityLevel >= 65 ? 'bg-purple-500' : 'bg-purple-500'
                      }`}
                      style={{ width: `${dialect.authenticityLevel}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Cultural Context Appropriateness */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-purple-400" />
            Cultural Context Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {culturalContextData.map((context, index) => (
              <motion.div
                key={context.contextType}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-6 bg-white rounded-lg border"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Shield className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">{context.contextType}</h4>
                      <p className="text-sm text-gray-600 capitalize">
                        {context.socialRegister} register • {context.culturalSensitivity}% sensitivity
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${getQualityColor(context.appropriatenessScore)}`}>
                      {context.appropriatenessScore}%
                    </div>
                    <div className="text-xs text-gray-500">Appropriateness</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Regional Variation</p>
                    <p className={`text-lg font-bold ${getQualityColor(context.regionalVariation)}`}>
                      {context.regionalVariation}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Generational</p>
                    <p className={`text-lg font-bold ${getQualityColor(context.generationalRelevance)}`}>
                      {context.generationalRelevance}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Sensitivity</p>
                    <p className={`text-lg font-bold ${getQualityColor(context.culturalSensitivity)}`}>
                      {context.culturalSensitivity}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Offensive Content</p>
                    <p className="text-lg font-bold text-purple-400">
                      {context.offensiveContent}%
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-2">Contextual Examples:</h5>
                    <ul className="space-y-1">
                      {context.contextualExamples.map((example, i) => (
                        <li key={i} className="text-sm text-gray-600 flex items-center gap-2">
                          <CheckCircle className="w-3 h-3 text-purple-600 flex-shrink-0" />
                          {example}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-2">Improvement Suggestions:</h5>
                    <ul className="space-y-1">
                      {context.improvementSuggestions.map((suggestion, i) => (
                        <li key={i} className="text-sm text-gray-600 flex items-center gap-2">
                          <Lightbulb className="w-3 h-3 text-purple-400 flex-shrink-0" />
                          {suggestion}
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

      {/* Quality Trends Over Time */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-600" />
            Language Quality Trends
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <ComposedChart data={qualityTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="overallScore"
                fill="#3b82f6"
                stroke="#1d4ed8"
                fillOpacity={0.3}
                name="Overall Score"
              />
              <Line
                type="monotone"
                dataKey="spanglishAuthenticity"
                stroke="#22c55e"
                strokeWidth={2}
                name="Spanglish Authenticity %"
              />
              <Line
                type="monotone"
                dataKey="grammarAccuracy"
                stroke="#f59e0b"
                strokeWidth={2}
                name="Grammar Accuracy %"
              />
              <Line
                type="monotone"
                dataKey="codeSwithingQuality"
                stroke="#8b5cf6"
                strokeWidth={2}
                name="Code-Switching Quality %"
              />
              <Line
                type="monotone"
                dataKey="culturalRelevance"
                stroke="#ef4444"
                strokeWidth={2}
                name="Cultural Relevance %"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Translation Quality Assessment */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-purple-600" />
            Translation Quality Assessment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {translationMetrics.map((translation, index) => (
              <motion.div
                key={`${translation.sourceLanguage}-${translation.targetLanguage}`}
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-white rounded-lg border"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {translation.sourceLanguage} → {translation.targetLanguage}
                    </h4>
                    <p className="text-sm text-gray-600">
                      Avg time: {translation.translationTime} min •
                      {translation.reviewRequired ? ' Review required' : ' Auto-approved'}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className={`text-xl font-bold ${getQualityColor(translation.semanticAccuracy)}`}>
                      {translation.semanticAccuracy}%
                    </div>
                    <div className="text-xs text-gray-500">Semantic Accuracy</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Cultural Nuance</span>
                    <span className={`font-semibold ${getQualityColor(translation.culturalNuance)}`}>
                      {translation.culturalNuance}%
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Idiomatic Expression</span>
                    <span className={`font-semibold ${getQualityColor(translation.idiomaticExpression)}`}>
                      {translation.idiomaticExpression}%
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Technical Terminology</span>
                    <span className={`font-semibold ${getQualityColor(translation.technicalTerminology)}`}>
                      {translation.technicalTerminology}%
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Context Preservation</span>
                    <span className={`font-semibold ${getQualityColor(translation.contextPreservation)}`}>
                      {translation.contextPreservation}%
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Readability Score</span>
                    <span className={`font-semibold ${getQualityColor(translation.readabilityScore)}`}>
                      {translation.readabilityScore}%
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Review Status</span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      translation.reviewRequired ? 'bg-purple-100 text-purple-400' : 'bg-purple-100 text-purple-800'
                    }`}>
                      {translation.reviewRequired ? 'Manual Review' : 'Auto-Approved'}
                    </span>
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