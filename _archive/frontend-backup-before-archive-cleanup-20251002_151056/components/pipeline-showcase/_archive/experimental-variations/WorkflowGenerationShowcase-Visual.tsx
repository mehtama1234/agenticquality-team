import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle,
  ChevronRight,
  Clock,
  Database,
  GitBranch,
  Package,
  Settings,
  Shield,
  Target,
  Users,
  Workflow,
  Zap,
} from 'lucide-react';

import { ClarityBadge, ClarityCard, ClaritySection } from '../../ui/clarity';

interface WorkflowStage {
  id: string;
  icon: React.ElementType;
  title: string;
  duration: string;
  tasks: string[];
  agents: { name: string; icon: React.ElementType }[];
  status: 'active' | 'warning' | 'complete';
  dependencies: string[];
}

const WorkflowGenerationShowcaseVisual: React.FC = () => {
  const [selectedStage, setSelectedStage] = useState<number | null>(0);

  const stages: WorkflowStage[] = [
    {
      id: 'data-prep',
      icon: Database,
      title: 'Data Preparation',
      duration: '2 days',
      tasks: ['Validate DICOM files', 'Extract metadata', 'Organize datasets'],
      agents: [
        { name: 'Validator Agent', icon: Shield },
        { name: 'Parser Agent', icon: Settings },
      ],
      status: 'complete',
      dependencies: [],
    },
    {
      id: 'annotation',
      icon: Target,
      title: 'Medical Annotation',
      duration: '5 days',
      tasks: ['Apply guidelines', 'Mark regions', 'Add classifications'],
      agents: [
        { name: 'Medical AI', icon: Activity },
        { name: 'Accuracy Monitor', icon: Zap },
      ],
      status: 'active',
      dependencies: ['data-prep'],
    },
    {
      id: 'quality-control',
      icon: Shield,
      title: 'Quality Control',
      duration: '2 days',
      tasks: ['Review annotations', 'Check compliance', 'Generate reports'],
      agents: [
        { name: 'QA Agent', icon: CheckCircle },
        { name: 'Compliance Bot', icon: Shield },
      ],
      status: 'warning',
      dependencies: ['annotation'],
    },
    {
      id: 'delivery',
      icon: Package,
      title: 'Final Delivery',
      duration: '1 day',
      tasks: ['Package results', 'Create documentation', 'Submit to client'],
      agents: [
        { name: 'Packager', icon: Package },
        { name: 'Reporter', icon: Activity },
      ],
      status: 'active',
      dependencies: ['quality-control'],
    },
  ];

  const totalDuration = stages.reduce((sum, stage) => {
    const days = parseInt(stage.duration.split(' ')[0]);
    return sum + days;
  }, 0);

  const activeAgents = stages.flatMap((s) => s.agents).length;

  return (
    <ClaritySection
      title="Workflow Process"
      description="Visual breakdown of your annotation pipeline"
      icon={<Workflow />}
    >
      {/* Clean Metrics Bar */}
      <div className="metrics-bar mb-8">
        <div className="flex items-center gap-8">
          <div className="metric-item">
            <div className="metric-icon">
              <GitBranch className="w-5 h-5 text-gray-500" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{stages.length}</div>
              <div className="text-sm text-gray-500">Stages</div>
            </div>
          </div>

          <div className="metric-item">
            <div className="metric-icon">
              <Clock className="w-5 h-5 text-gray-500" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{totalDuration}</div>
              <div className="text-sm text-gray-500">Total Days</div>
            </div>
          </div>

          <div className="metric-item">
            <div className="metric-icon">
              <Zap className="w-5 h-5 text-gray-500" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{activeAgents}</div>
              <div className="text-sm text-gray-500">AI Agents</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Activity className="w-4 h-4 text-gray-500" />
          Optimized for efficiency
        </div>
      </div>

      {/* Visual Workflow Pipeline */}
      <div className="relative mb-8">
        {/* Connection Lines */}
        <div className="absolute top-12 left-8 right-8 workflow-connection" />

        <div className="grid grid-cols-4 gap-4 relative">
          {stages.map((stage, index) => (
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => setSelectedStage(selectedStage === index ? null : index)}
              className="cursor-pointer"
            >
              {/* Stage Node */}
              <div className="relative">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className={`
                    relative z-10 mx-auto w-24 h-24 rounded-2xl flex items-center justify-center
                    transition-all ${
                      selectedStage === index ? 'card-active' : 'card-default card-hover'
                    }
                  `}
                >
                  <stage.icon
                    className={`w-10 h-10 ${
                      selectedStage === index ? 'text-purple-700' : 'text-gray-400'
                    }`}
                  />

                  {/* Status Indicator - minimal */}
                  {stage.status === 'warning' && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-purple-50 border border-purple-200" />
                  )}
                </motion.div>

                {/* Stage Info */}
                <div className="text-center mt-3">
                  <div
                    className={`text-sm font-medium ${selectedStage === index ? 'text-purple-900' : 'text-gray-600'}`}
                  >
                    {stage.title}
                  </div>
                  <div className="text-xs text-gray-500">{stage.duration}</div>
                </div>

                {/* Connection Arrow */}
                {index < stages.length - 1 && (
                  <div className="absolute top-12 left-full w-full flex items-center justify-center -ml-2">
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Stage Details */}
      <AnimatePresence mode="wait">
        {selectedStage !== null && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8 overflow-hidden"
          >
            <ClarityCard className="card-active">
              <div className="flex items-start gap-6">
                <div className="w-16 h-16 rounded-xl bg-purple-50 flex items-center justify-center">
                  {React.createElement(stages[selectedStage].icon, {
                    className: 'w-8 h-8 text-purple-700',
                  })}
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-medium text-gray-900">
                        {stages[selectedStage].title}
                      </h3>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-sm text-gray-500">
                          {stages[selectedStage].duration}
                        </span>
                        <span
                          className={`text-xs font-medium px-2 py-1 rounded ${
                            stages[selectedStage].status === 'warning'
                              ? 'border border-purple-200 text-gray-700'
                              : 'border-l-2 border-purple-600 pl-3 text-gray-900 font-semibold'
                          }`}
                        >
                          {stages[selectedStage].status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    {/* Tasks */}
                    <div>
                      <div className="flex items-center gap-2 text-base font-semibold text-gray-700 mb-3">
                        <CheckCircle className="w-4 h-4 text-gray-500" />
                        Key Tasks
                      </div>
                      <div className="space-y-2">
                        {stages[selectedStage].tasks.map((task, idx) => (
                          <motion.div
                            key={task}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="flex items-center gap-2 text-sm text-gray-600"
                          >
                            <div className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                            <span>{task}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* AI Agents */}
                    <div>
                      <div className="flex items-center gap-2 text-base font-semibold text-gray-700 mb-3">
                        <Zap className="w-4 h-4 text-gray-500" />
                        AI Agents
                      </div>
                      <div className="space-y-2">
                        {stages[selectedStage].agents.map((agent, idx) => (
                          <motion.div
                            key={agent.name}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="flex items-center gap-3"
                          >
                            <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center">
                              <agent.icon className="w-4 h-4 text-gray-500" />
                            </div>
                            <span className="text-sm text-gray-600">{agent.name}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Dependencies */}
                  {stages[selectedStage].dependencies.length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <GitBranch className="w-3 h-3" />
                        Depends on: {stages[selectedStage].dependencies.join(', ')}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </ClarityCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Status Summary */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white border border-gray-200 shadow-sm rounded-lg p-4 hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-gray-500" />
            <div>
              <div className="font-semibold text-gray-900">1 Complete</div>
              <div className="text-sm text-gray-500">Ready for next</div>
            </div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          className="bg-purple-50 border border-purple-200 shadow-md rounded-lg border-l-4 border-l-purple-600 p-4"
        >
          <div className="flex items-center gap-3">
            <Activity className="w-6 h-6 text-purple-700" />
            <div>
              <div className="font-semibold text-gray-900">2 Active</div>
              <div className="text-sm text-gray-500">In progress</div>
            </div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white border border-gray-200 shadow-sm rounded-lg p-4 border-l-2 border-l-orange-200 hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-gray-500" />
            <div>
              <div className="font-semibold text-gray-900">1 Warning</div>
              <div className="text-sm text-gray-500">Needs attention</div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Workflow className="w-4 h-4 text-gray-500" />
          Workflow generated from your requirements
        </div>
        <button className="flex items-center gap-2 px-3 py-2 font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-all">
          <span>View detailed timeline</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </ClaritySection>
  );
};

export default WorkflowGenerationShowcaseVisual;
