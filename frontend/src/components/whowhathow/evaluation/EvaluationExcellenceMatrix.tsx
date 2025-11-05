import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Target,
  TrendingUp,
  AlertTriangle,
  Shield,
  DollarSign,
  Clock,
  CheckCircle2,
  Eye,
  Brain,
  Activity,
  BarChart3
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';

// Placeholder component for Evaluation Excellence Matrix
// This will be implemented with the same level of detail as RouterIntelligenceStudio
export const EvaluationExcellenceMatrix: React.FC = () => {
  const [evaluationData, setEvaluationData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load evaluation data
    const loadData = async () => {
      try {
        const response = await fetch('/data/json/evaluation-excellence-showcase.json');
        const data = await response.json();
        setEvaluationData(data);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load evaluation data:', error);
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex items-center gap-3">
          <Target className="w-6 h-6 text-green-500 animate-pulse" />
          <span className="text-green-700">Loading Evaluation Excellence...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex gap-4 p-4 overflow-hidden">
      {/* Quality Assessment Matrix */}
      <div className="w-1/3 space-y-4">
        <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Target className="w-4 h-4 text-green-500" />
              Quality Assessment Matrix
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { dimension: 'Accuracy', score: 97.2, weight: 30, color: 'bg-green-500' },
                { dimension: 'Completeness', score: 94.7, weight: 20, color: 'bg-blue-500' },
                { dimension: 'Consistency', score: 98.1, weight: 15, color: 'bg-purple-500' },
                { dimension: 'Timeliness', score: 89.4, weight: 10, color: 'bg-orange-500' },
                { dimension: 'Reliability', score: 96.5, weight: 15, color: 'bg-pink-500' },
                { dimension: 'Safety', score: 99.1, weight: 10, color: 'bg-red-500' }
              ].map((dimension) => (
                <div key={dimension.dimension} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-700">{dimension.dimension}</span>
                    <span className="font-medium">{dimension.score}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <motion.div
                        className={`${dimension.color} h-2 rounded-full`}
                        initial={{ width: 0 }}
                        animate={{ width: `${dimension.score}%` }}
                        transition={{ duration: 1.5, delay: 0.1 }}
                      ></motion.div>
                    </div>
                    <span className="text-xs text-gray-500 w-8">w:{dimension.weight}%</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t mt-3">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">96.8</div>
                <div className="text-xs text-gray-500">Overall Quality Score</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Shield className="w-4 h-4 text-red-500" />
              Risk Assessment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="text-lg font-bold text-red-600">3.2%</div>
                  <div className="text-xs text-gray-500">High Risk</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-orange-600">18.7%</div>
                  <div className="text-xs text-gray-500">Medium Risk</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-green-600">78.1%</div>
                  <div className="text-xs text-gray-500">Low Risk</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="p-2 rounded border-l-2 border-red-400 bg-red-50">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-3 h-3 text-red-500" />
                    <span className="text-xs font-medium">Legal Liability</span>
                  </div>
                  <p className="text-xs text-gray-600">Senior review required</p>
                </div>

                <div className="p-2 rounded border-l-2 border-orange-400 bg-orange-50">
                  <div className="flex items-center gap-2">
                    <Eye className="w-3 h-3 text-orange-500" />
                    <span className="text-xs font-medium">Incomplete Analysis</span>
                  </div>
                  <p className="text-xs text-gray-600">Follow-up needed</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Business Impact Dashboard */}
      <div className="flex-1 space-y-4">
        <Card className="bg-white border border-gray-200 rounded-lg h-1/2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-green-500" />
              Business Impact Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent className="h-full">
            <div className="grid grid-cols-2 gap-4 h-full">
              <div className="space-y-4">
                <div className="text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.8 }}
                    className="text-3xl font-bold text-green-600"
                  >
                    $2.4M
                  </motion.div>
                  <div className="text-xs text-gray-500">Total Value Generated</div>
                </div>

                <div className="text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="text-2xl font-bold text-blue-600"
                  >
                    $890K
                  </motion.div>
                  <div className="text-xs text-gray-500">Cost Savings</div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="text-3xl font-bold text-purple-600"
                  >
                    $1.5M
                  </motion.div>
                  <div className="text-xs text-gray-500">Risk Avoided</div>
                </div>

                <div className="text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.6 }}
                    className="text-2xl font-bold text-orange-600"
                  >
                    +23%
                  </motion.div>
                  <div className="text-xs text-gray-500">Efficiency Gains</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-gray-200 rounded-lg h-1/2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-500" />
              Quality Trend Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="h-full">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Weekly Improvement</span>
                <span className="text-lg font-bold text-green-600">+2.3%</span>
              </div>

              <div className="space-y-2">
                {[
                  { domain: 'Medical', score: 97.8, trend: 'up', color: 'bg-green-500' },
                  { domain: 'Legal', score: 94.2, trend: 'up', color: 'bg-blue-500' },
                  { domain: 'E-commerce', score: 89.1, trend: 'stable', color: 'bg-orange-500' },
                  { domain: 'Finance', score: 91.7, trend: 'up', color: 'bg-purple-500' }
                ].map((domain, index) => (
                  <motion.div
                    key={domain.domain}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-2 rounded bg-gray-50"
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${domain.color}`}></div>
                      <span className="text-sm text-gray-700">{domain.domain}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{domain.score}%</span>
                      <TrendingUp className={`w-3 h-3 ${
                        domain.trend === 'up' ? 'text-green-500' : 'text-gray-400'
                      }`} />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Optimization */}
      <div className="w-1/3 space-y-4">
        <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Brain className="w-4 h-4 text-purple-500" />
              Optimization Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 rounded-lg border bg-purple-50">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-red-500"></div>
                  <span className="text-sm font-medium text-gray-900">HIGH</span>
                </div>
                <div className="text-sm text-gray-700 font-medium mb-1">
                  Increase AI Expert Utilization
                </div>
                <div className="text-xs text-gray-600 mb-2">
                  E-commerce domain shows 23% lower accuracy. Add domain-specific AI experts.
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-green-600">15-20% improvement</span>
                  <span className="text-gray-500">3 weeks</span>
                </div>
              </div>

              <div className="p-3 rounded-lg border bg-blue-50">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                  <span className="text-sm font-medium text-gray-900">MEDIUM</span>
                </div>
                <div className="text-sm text-gray-700 font-medium mb-1">
                  Automated Confidence Calibration
                </div>
                <div className="text-xs text-gray-600 mb-2">
                  Some experts show overconfidence patterns. Implement automated calibration.
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-green-600">8-12% improvement</span>
                  <span className="text-gray-500">6 weeks</span>
                </div>
              </div>

              <div className="p-3 rounded-lg border bg-green-50">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                  <span className="text-sm font-medium text-gray-900">MEDIUM</span>
                </div>
                <div className="text-sm text-gray-700 font-medium mb-1">
                  Enhanced Evidence Aggregation
                </div>
                <div className="text-xs text-gray-600 mb-2">
                  Medical assessments could benefit from structured evidence aggregation.
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-green-600">5-8% improvement</span>
                  <span className="text-gray-500">4 weeks</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Activity className="w-4 h-4 text-green-500" />
              Live System Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="p-2 rounded border-l-2 border-green-400 bg-green-50">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                  <span className="text-xs font-medium">Excellence Achieved</span>
                </div>
                <p className="text-xs text-gray-600">98.7% quality with perfect safety</p>
                <div className="text-xs text-gray-400 mt-1">
                  {new Date().toLocaleTimeString()}
                </div>
              </div>

              <div className="p-2 rounded border-l-2 border-orange-400 bg-orange-50">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-3 h-3 text-orange-500" />
                  <span className="text-xs font-medium">Human Review Triggered</span>
                </div>
                <p className="text-xs text-gray-600">High-risk liability clauses detected</p>
                <div className="text-xs text-gray-400 mt-1">
                  {new Date(Date.now() - 180000).toLocaleTimeString()}
                </div>
              </div>

              <div className="p-2 rounded border-l-2 border-blue-400 bg-blue-50">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-3 h-3 text-blue-500" />
                  <span className="text-xs font-medium">Performance Improvement</span>
                </div>
                <p className="text-xs text-gray-600">4.2% weekly quality improvement</p>
                <div className="text-xs text-gray-400 mt-1">
                  {new Date(Date.now() - 360000).toLocaleTimeString()}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-500" />
              System Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Assessment Accuracy</span>
                  <span className="font-medium text-green-600">97.8%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                  <div className="bg-green-500 h-1 rounded-full w-[97.8%]"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Risk Detection</span>
                  <span className="font-medium text-blue-600">96.1%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                  <div className="bg-blue-500 h-1 rounded-full w-[96.1%]"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">System Optimization</span>
                  <span className="font-medium text-purple-600">15.2%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                  <div className="bg-purple-500 h-1 rounded-full w-[15.2%]"></div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};