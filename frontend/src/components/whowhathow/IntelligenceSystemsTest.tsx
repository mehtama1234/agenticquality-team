import React, { useState, useEffect } from 'react';
import {
  Brain,
  Users,
  Scale,
  Target,
  ChevronRight,
  ArrowRight,
  Activity,
  Zap,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  BarChart3,
  Play,
  Sparkles,
  Circle,
  User,
  FileText,
  Wifi,
  WifiOff
} from 'lucide-react';
import { WorkflowLiveOperations } from '../../../components/quality/WorkflowLiveOperations';

type ViewType = 'home' | 'router' | 'aggregation' | 'evaluation' | 'live-operations';

interface WorkItem {
  id: number;
  type: string;
  workflow: string;
  stakes: number;
  novelty: number;
  speed: number;
  trust: number;
  x: number;
  progress: number;
  stage: 'team_formation' | 'working' | 'results_ready' | 'quality_assessment' | 'manager_review';
  teamAssigned: boolean;
  resultsReady: boolean;
  qualityScore: number;
  managerApproval: 'approved' | 'needs_revision' | null;
}

interface Expert {
  id: number;
  name: string;
  specialty: string;
  online: boolean;
  load: number;
  x: number;
  y: number;
}

const IntelligenceSystemsShowcase: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('home');

  // Animation state for live visualizations
  const [workItems, setWorkItems] = useState<WorkItem[]>([]);
  const [experts, setExperts] = useState<Expert[]>([]);
  const [systemLoad, setSystemLoad] = useState(0);
  const [qualityScore, setQualityScore] = useState(0);
  const [activeConnections, setActiveConnections] = useState<any[]>([]);

  // Simulate real-time workflow data updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Generate new workflows
      if (Math.random() < 0.2) {
        const workflows = [
          'Patient X-Ray Analysis',
          'Financial Risk Assessment',
          'Legal Contract Review',
          'Manufacturing Quality Check',
          'Medical Diagnosis Review'
        ];
        const newWorkItem = {
          id: Date.now(),
          type: ['medical', 'financial', 'legal', 'manufacturing', 'medical'][Math.floor(Math.random() * 5)],
          workflow: workflows[Math.floor(Math.random() * workflows.length)],
          stakes: Math.random() * 100,
          novelty: Math.random() * 100,
          speed: Math.random() * 100,
          trust: Math.random() * 100,
          x: 10,
          progress: 0,
          stage: 'team_formation', // team_formation, working, results_ready, quality_assessment, manager_review
          teamAssigned: false,
          resultsReady: false,
          qualityScore: 0,
          managerApproval: null
        };
        setWorkItems(prev => [...prev.slice(-2), newWorkItem]);
      }

      // Update system metrics
      setSystemLoad(prev => Math.max(0, Math.min(100, prev + (Math.random() - 0.5) * 10)));
      setQualityScore(prev => Math.max(0, Math.min(100, prev + (Math.random() - 0.4) * 5)));

      // Update workflow progress through stages
      setWorkItems(prev => prev.map(item => {
        const newProgress = Math.min(100, item.progress + Math.random() * 8);
        let newStage = item.stage;
        let teamAssigned = item.teamAssigned;
        let resultsReady = item.resultsReady;
        let qualityScore = item.qualityScore;
        let managerApproval = item.managerApproval;

        // Progress through workflow stages
        if (newProgress > 20 && !teamAssigned) {
          newStage = 'working';
          teamAssigned = true;
        }
        if (newProgress > 50 && !resultsReady) {
          newStage = 'results_ready';
          resultsReady = true;
        }
        if (newProgress > 70) {
          newStage = 'quality_assessment';
          qualityScore = Math.max(qualityScore, Math.random() * 100);
        }
        if (newProgress > 85) {
          newStage = 'manager_review';
          if (managerApproval === null) {
            managerApproval = Math.random() > 0.3 ? 'approved' : 'needs_revision';
          }
        }

        return {
          ...item,
          progress: newProgress,
          stage: newStage,
          teamAssigned,
          resultsReady,
          qualityScore,
          managerApproval,
          x: Math.min(90, item.x + Math.random() * 3)
        };
      }).filter(item => item.progress < 100 || item.stage !== 'manager_review'));

    }, 1500);

    return () => clearInterval(interval);
  }, []);

  // Initialize experts
  useEffect(() => {
    const expertData = [
      { id: 1, name: 'Dr. Sarah Chen', specialty: 'Medical', online: true, load: 0.3, x: 20, y: 30 },
      { id: 2, name: 'Prof. Alex Kumar', specialty: 'Legal', online: true, load: 0.7, x: 80, y: 20 },
      { id: 3, name: 'Maria Rodriguez', specialty: 'Financial', online: false, load: 0.0, x: 60, y: 70 },
      { id: 4, name: 'Dr. James Park', specialty: 'Manufacturing', online: true, load: 0.9, x: 40, y: 50 },
      { id: 5, name: 'Lisa Thompson', specialty: 'Safety', online: true, load: 0.2, x: 70, y: 40 }
    ];
    setExperts(expertData);
  }, []);

  interface ButtonProps {
    onClick?: () => void;
    children: React.ReactNode;
    className?: string;
    variant?: 'primary' | 'ghost' | 'outline';
    size?: 'sm' | 'default' | 'lg';
    [key: string]: any;
  }

  const Button: React.FC<ButtonProps> = ({ onClick, children, className = '', variant = 'primary', size = 'default', ...props }) => {
    const baseClasses = "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";

    const variants: Record<string, string> = {
      primary: "bg-purple-600 text-white hover:bg-purple-700 shadow-sm hover:shadow-md",
      ghost: "text-gray-700 hover:bg-gray-50 hover:text-gray-900",
      outline: "border border-purple-600 text-purple-600 hover:bg-purple-50"
    };

    const sizes: Record<string, string> = {
      sm: "h-8 px-3 text-sm",
      default: "h-10 px-4 py-2 text-base",
      lg: "h-11 px-6 text-lg"
    };

    return (
      <button
        onClick={onClick}
        className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  };

  // Human-AI Expert Team Formation Visualization
  const ExpertTeamFormation = () => (
    <div className="bg-gray-900 rounded-lg p-6 h-80 relative overflow-hidden">
      <div className="text-white mb-4">
        <h4 className="text-lg font-medium">Human-AI Expert Teams</h4>
        <p className="text-sm text-gray-300">Live team formation for specific workflows</p>
      </div>

      {/* Current Active Teams */}
      <div className="grid grid-cols-2 gap-4 h-60 overflow-y-auto">
        {workItems.filter(item => item.teamAssigned).map((item, index) => (
          <div key={item.id} className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <div className="text-white text-sm font-medium mb-2 truncate">
              {item.workflow}
            </div>

            {/* Team Members */}
            <div className="flex items-center space-x-2 mb-3">
              {/* Human Expert */}
              <div className="flex items-center space-x-1">
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                  <User className="w-3 h-3 text-white" />
                </div>
                <span className="text-xs text-gray-300">Dr. {item.type === 'medical' ? 'Chen' : item.type === 'legal' ? 'Kumar' : 'Park'}</span>
              </div>

              {/* AI Agent */}
              <div className="flex items-center space-x-1">
                <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                  <Brain className="w-3 h-3 text-white" />
                </div>
                <span className="text-xs text-gray-300">AI-{item.type}</span>
              </div>
            </div>

            {/* Stage Indicator */}
            <div className="flex items-center space-x-2 mb-2">
              <div className={`w-2 h-2 rounded-full ${
                item.stage === 'working' ? 'bg-yellow-500 animate-pulse' :
                item.stage === 'results_ready' ? 'bg-green-500' :
                item.stage === 'quality_assessment' ? 'bg-blue-500' :
                'bg-purple-500'
              }`} />
              <span className="text-xs text-gray-400">
                {item.stage === 'working' ? 'Working...' :
                 item.stage === 'results_ready' ? 'Results Ready' :
                 item.stage === 'quality_assessment' ? 'Quality Check' :
                 'Manager Review'}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-600 rounded-full h-1">
              <div
                className="h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-1000"
                style={{ width: `${item.progress}%` }}
              />
            </div>
          </div>
        ))}

        {/* Empty State */}
        {workItems.filter(item => item.teamAssigned).length === 0 && (
          <div className="col-span-2 flex items-center justify-center h-40 text-gray-500">
            <div className="text-center">
              <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Waiting for new workflows...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Particle System for Work Flow
  const WorkFlowParticles = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6 h-32 relative overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-medium text-gray-900">Live Work Flow</h4>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Activity className="w-4 h-4" />
          <span>{workItems.length} active</span>
        </div>
      </div>

      {/* Work Item Particles */}
      {workItems.map(item => (
        <div
          key={item.id}
          className="absolute transition-all duration-1000 ease-linear"
          style={{
            left: `${item.x}%`,
            top: '50%',
            transform: 'translateY(-50%)'
          }}
        >
          <div className={`w-4 h-4 rounded-full shadow-lg animate-pulse ${
            item.type === 'medical' ? 'bg-red-500' :
            item.type === 'legal' ? 'bg-blue-500' :
            item.type === 'financial' ? 'bg-green-500' :
            'bg-purple-500'
          }`}>
            <div className={`w-2 h-2 rounded-full bg-white m-1 ${
              item.progress > 50 ? 'animate-ping' : ''
            }`} />
          </div>
        </div>
      ))}

      {/* Flow Path */}
      <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-200 transform -translate-y-1/2">
        <div className="h-full bg-gradient-to-r from-purple-500 to-blue-500 animate-pulse opacity-50" />
      </div>
    </div>
  );

  // Quality Agents Assessment & Manager Review
  const QualityAssessmentPipeline = () => (
    <div className="space-y-4">
      {/* Quality Agents Working */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-lg font-medium text-gray-900 mb-4">Quality Agents Assessment</h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Results Coming In */}
          <div>
            <h5 className="text-sm font-medium text-gray-900 mb-3">Results Received</h5>
            <div className="space-y-3">
              {workItems.filter(item => item.resultsReady).map(item => (
                <div key={item.id} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-900 truncate">
                      {item.workflow}
                    </span>
                    <div className={`w-2 h-2 rounded-full ${
                      item.stage === 'results_ready' ? 'bg-blue-500 animate-pulse' :
                      item.stage === 'quality_assessment' ? 'bg-yellow-500' :
                      'bg-green-500'
                    }`} />
                  </div>

                  {/* Team Results */}
                  <div className="text-xs text-gray-600 mb-2">
                    Human Expert: <span className="text-green-600">✓ Complete</span> |
                    AI Agent: <span className="text-green-600">✓ Complete</span>
                  </div>

                  {/* Quality Score */}
                  {item.stage !== 'results_ready' && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">Quality Score:</span>
                      <span className={`text-sm font-semibold ${
                        item.qualityScore > 85 ? 'text-green-600' :
                        item.qualityScore > 70 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {item.qualityScore.toFixed(1)}%
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quality Assessment Process */}
          <div>
            <h5 className="text-sm font-medium text-gray-900 mb-3">Quality Rubric Assessment</h5>
            <div className="space-y-3">
              {['Accuracy', 'Completeness', 'Consistency', 'Reliability'].map((criteria, i) => {
                const score = Math.max(70, Math.min(98, qualityScore + (Math.random() - 0.5) * 20));
                return (
                  <div key={criteria} className="bg-gray-50 rounded-lg p-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-gray-700">{criteria}</span>
                      <span className={`text-sm font-semibold ${
                        score > 85 ? 'text-green-600' : score > 70 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {score.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-1000 ${
                          score > 85 ? 'bg-green-500' : score > 70 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${score}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Quality Manager Review */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-lg font-medium text-gray-900 mb-4">Quality Manager Review</h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {workItems.filter(item => item.stage === 'manager_review').map(item => (
            <div key={item.id} className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm font-medium text-gray-900 mb-2 truncate">
                {item.workflow}
              </div>

              <div className="space-y-2 mb-3">
                <div className="flex justify-between text-xs">
                  <span>Quality Score:</span>
                  <span className={`font-semibold ${
                    item.qualityScore > 85 ? 'text-green-600' :
                    item.qualityScore > 70 ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {item.qualityScore.toFixed(1)}%
                  </span>
                </div>

                <div className="flex justify-between text-xs">
                  <span>Team:</span>
                  <span className="text-gray-600">Human + AI</span>
                </div>
              </div>

              {/* Manager Decision */}
              <div className={`p-2 rounded text-center text-sm font-medium ${
                item.managerApproval === 'approved'
                  ? 'bg-green-100 text-green-800'
                  : item.managerApproval === 'needs_revision'
                  ? 'bg-red-100 text-red-800'
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {item.managerApproval === 'approved' && (
                  <div className="flex items-center justify-center space-x-1">
                    <CheckCircle className="w-4 h-4" />
                    <span>Approved</span>
                  </div>
                )}
                {item.managerApproval === 'needs_revision' && (
                  <div className="flex items-center justify-center space-x-1">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Needs Revision</span>
                  </div>
                )}
                {item.managerApproval === null && (
                  <div className="flex items-center justify-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>Under Review</span>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Empty State */}
          {workItems.filter(item => item.stage === 'manager_review').length === 0 && (
            <div className="col-span-3 flex items-center justify-center h-32 text-gray-500">
              <div className="text-center">
                <Target className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No items awaiting manager review</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (currentView === 'router') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 p-4">
          <Button
            onClick={() => setCurrentView('home')}
            variant="ghost"
            size="sm"
            className="mb-4"
          >
            <ChevronRight className="w-4 h-4 mr-2 rotate-180" />
            Back to Intelligence Systems
          </Button>
          <h1 className="text-2xl font-semibold text-gray-900">WHO Decision Engine</h1>
          <p className="text-gray-600">Expert routing intelligence system</p>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Coming Soon</h2>
            <p className="text-gray-600">Advanced expert routing and decision engine interface</p>
          </div>
        </div>
      </div>
    );
  }

  if (currentView === 'aggregation') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 p-4">
          <Button
            onClick={() => setCurrentView('home')}
            variant="ghost"
            size="sm"
            className="mb-4"
          >
            <ChevronRight className="w-4 h-4 mr-2 rotate-180" />
            Back to Intelligence Systems
          </Button>
          <h1 className="text-2xl font-semibold text-gray-900">HOW Coordination Engine</h1>
          <p className="text-gray-600">Expert collaboration and aggregation system</p>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Coming Soon</h2>
            <p className="text-gray-600">Advanced coordination and aggregation interface</p>
          </div>
        </div>
      </div>
    );
  }

  if (currentView === 'evaluation') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 p-4">
          <Button
            onClick={() => setCurrentView('home')}
            variant="ghost"
            size="sm"
            className="mb-4"
          >
            <ChevronRight className="w-4 h-4 mr-2 rotate-180" />
            Back to Intelligence Systems
          </Button>
          <h1 className="text-2xl font-semibold text-gray-900">DID IT WORK Validation Engine</h1>
          <p className="text-gray-600">Quality validation and outcome measurement system</p>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Coming Soon</h2>
            <p className="text-gray-600">Advanced quality validation and measurement interface</p>
          </div>
        </div>
      </div>
    );
  }

  if (currentView === 'live-operations') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 p-4">
          <Button
            onClick={() => setCurrentView('home')}
            variant="ghost"
            size="sm"
            className="mb-4"
          >
            <ChevronRight className="w-4 h-4 mr-2 rotate-180" />
            Back to Intelligence Systems
          </Button>
          <h1 className="text-2xl font-semibold text-gray-900">Live Operations Center</h1>
          <p className="text-gray-600">Real-time monitoring of human-AI workflow operations</p>
        </div>
        <WorkflowLiveOperations />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Brain className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Intelligence Systems Showcase</h1>
              <p className="text-gray-600">Real-time decision intelligence for work coordination</p>
            </div>
          </div>

          <div className="text-center mt-8">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Every work decision comes down to 3 universal questions
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Watch how our system answers them in real-time across different domains and complexity levels
            </p>
          </div>
        </div>
      </div>

      {/* Live Visualizations Section */}
      <div className="px-6 py-8">
        <div className="text-center mb-8">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Live Human-AI Workflow Execution
          </h3>
          <p className="text-gray-600">
            Watch teams form, complete work, get assessed by quality agents, and reviewed by managers
          </p>
        </div>

        <div className="space-y-6">
          {/* Human-AI Expert Team Formation */}
          <ExpertTeamFormation />

          {/* Workflow Progress Pipeline */}
          <WorkFlowParticles />

          {/* Quality Agents Assessment & Manager Review */}
          <QualityAssessmentPipeline />
        </div>
      </div>

      {/* The 3 Universal Questions */}
      <div className="px-6 pb-8">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* WHO Questions */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">WHO Decides</h3>
                <span className="text-sm text-gray-500">4 Decision Factors</span>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">What are the stakes?</p>
                  <p className="text-xs text-gray-600">Life-critical → Financial → Routine</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <Sparkles className="w-4 h-4 text-yellow-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">How novel is this?</p>
                  <p className="text-xs text-gray-600">Never seen → Routine pattern</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <Zap className="w-4 h-4 text-blue-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">How fast is needed?</p>
                  <p className="text-xs text-gray-600">200ms → Days to decide</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <Shield className="w-4 h-4 text-green-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Can we trust input?</p>
                  <p className="text-xs text-gray-600">Fraud attempts → Clean data</p>
                </div>
              </div>
            </div>

            <Button
              onClick={() => setCurrentView('router')}
              className="w-full"
            >
              <Brain className="w-4 h-4 mr-2" />
              Explore WHO Engine
            </Button>
          </div>

          {/* HOW Questions */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Scale className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">HOW Combine</h3>
                <span className="text-sm text-gray-500">4 Coordination Methods</span>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Do experts agree?</p>
                  <p className="text-xs text-gray-600">Consensus → Disagreement</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <TrendingUp className="w-4 h-4 text-purple-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Who has expertise?</p>
                  <p className="text-xs text-gray-600">Domain expert hierarchy</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Any safety concerns?</p>
                  <p className="text-xs text-gray-600">Safety expert can override</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <Clock className="w-4 h-4 text-orange-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Need more experts?</p>
                  <p className="text-xs text-gray-600">Escalate when uncertain</p>
                </div>
              </div>
            </div>

            <Button
              onClick={() => setCurrentView('aggregation')}
              className="w-full"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Explore HOW Engine
            </Button>
          </div>

          {/* DID IT WORK Questions */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Target className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">DID IT WORK?</h3>
                <span className="text-sm text-gray-500">3 Validation Methods</span>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <Play className="w-4 h-4 text-blue-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Test in simulation</p>
                  <p className="text-xs text-gray-600">Safe environment, instant feedback</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Check golden dataset</p>
                  <p className="text-xs text-gray-600">Compare to known answers</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <TrendingUp className="w-4 h-4 text-purple-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Measure real outcomes</p>
                  <p className="text-xs text-gray-600">Patient results, defect rates</p>
                </div>
              </div>

              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-xs text-green-800 font-medium">
                  Different domains measure success differently
                </p>
              </div>
            </div>

            <Button
              onClick={() => setCurrentView('evaluation')}
              className="w-full"
            >
              <Target className="w-4 h-4 mr-2" />
              Explore VALIDATION Engine
            </Button>
          </div>

          {/* LIVE OPERATIONS Questions */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Activity className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">LIVE Operations</h3>
                <span className="text-sm text-gray-500">Real-time Monitoring</span>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <Users className="w-4 h-4 text-blue-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Team Formation & Progress</p>
                  <p className="text-xs text-gray-600">Watch expert-AI teams form and complete workflows</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <Shield className="w-4 h-4 text-purple-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Quality Assessment Pipeline</p>
                  <p className="text-xs text-gray-600">Real-time quality scoring and validation</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Manager Review & Approval</p>
                  <p className="text-xs text-gray-600">Live manager decisions and workflow completion</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">System Health & Alerts</p>
                  <p className="text-xs text-gray-600">Monitor bottlenecks and operational metrics</p>
                </div>
              </div>
            </div>

            <Button
              onClick={() => setCurrentView('live-operations')}
              className="w-full"
            >
              <Activity className="w-4 h-4 mr-2" />
              Explore LIVE Operations
            </Button>
          </div>
        </div>
      </div>

      {/* Domain Automation Levels */}
      <div className="px-6 pb-8">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="text-center mb-8">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Different Stakes → Different Automation
            </h3>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Our system automatically calibrates automation levels based on domain risk and complexity
            </p>
          </div>

          <div className="grid lg:grid-cols-4 gap-6">
            {/* Life-Critical */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-red-100 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Life-Critical</h4>
                  <p className="text-xs text-red-600">25-45% Automation</p>
                </div>
              </div>

              <div className="space-y-2 mb-4 text-xs">
                <div className="flex items-center space-x-2">
                  <span>🏥</span>
                  <span>Medical Emergency</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>👶</span>
                  <span>Child Welfare</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>🚨</span>
                  <span>Emergency Dispatch</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-red-500 rounded-full" style={{width: '35%'}}></div>
                </div>
                <p className="text-xs text-gray-500">Human oversight always required</p>
              </div>
            </div>

            {/* Safety-Critical */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Shield className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Safety-Critical</h4>
                  <p className="text-xs text-yellow-600">55-85% Automation</p>
                </div>
              </div>

              <div className="space-y-2 mb-4 text-xs">
                <div className="flex items-center space-x-2">
                  <span>🏭</span>
                  <span>Manufacturing</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>✈️</span>
                  <span>Aviation Safety</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>🔒</span>
                  <span>Cybersecurity</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-yellow-500 rounded-full" style={{width: '70%'}}></div>
                </div>
                <p className="text-xs text-gray-500">Zero tolerance for safety violations</p>
              </div>
            </div>

            {/* Knowledge Work */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Brain className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Knowledge Work</h4>
                  <p className="text-xs text-blue-600">25-60% Automation</p>
                </div>
              </div>

              <div className="space-y-2 mb-4 text-xs">
                <div className="flex items-center space-x-2">
                  <span>⚖️</span>
                  <span>Legal Analysis</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>🎓</span>
                  <span>Academic Research</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>🔬</span>
                  <span>Scientific Review</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-blue-500 rounded-full" style={{width: '42%'}}></div>
                </div>
                <p className="text-xs text-gray-500">Expert judgment critical</p>
              </div>
            </div>

            {/* Process Efficiency */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Zap className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Process Efficiency</h4>
                  <p className="text-xs text-green-600">60-85% Automation</p>
                </div>
              </div>

              <div className="space-y-2 mb-4 text-xs">
                <div className="flex items-center space-x-2">
                  <span>💬</span>
                  <span>Social Media</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>🏪</span>
                  <span>Supply Chain</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>🛡️</span>
                  <span>Insurance Claims</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-green-500 rounded-full" style={{width: '78%'}}></div>
                </div>
                <p className="text-xs text-gray-500">Speed and scale requirements</p>
              </div>
            </div>
          </div>

          {/* Key Insight */}
          <div className="mt-8 bg-purple-50 border border-purple-200 rounded-lg p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4 text-center">Key Insight</h4>
            <p className="text-gray-700 mb-4 text-center">
              <strong>Domain risk profile drives architecture</strong> - not just technical capability
            </p>

            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center justify-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <span>Higher stakes = More human oversight</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <Clock className="w-4 h-4 text-blue-500" />
                <span>Speed needs = Routing decisions</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <TrendingUp className="w-4 h-4 text-green-500" />
                <span>System learns = Better over time</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntelligenceSystemsShowcase;
export { IntelligenceSystemsShowcase };