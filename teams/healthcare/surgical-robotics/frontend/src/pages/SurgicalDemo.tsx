import React, { useState } from 'react';
import { SurgicalPipelineShowcase } from '../components/showcase/SurgicalPipelineShowcase';
import { Heart, Activity, Users, Shield } from 'lucide-react';

export const SurgicalDemo: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);

  const handleStart = () => {
    setIsRunning(true);
  };

  const handleReset = () => {
    setIsRunning(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
              <Heart className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Surgical Robotics Data Annotation</h1>
              <p className="text-gray-600">Quality-focused annotation pipeline for surgical procedures</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-purple-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900">Expert Routing</h3>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              Smart matching of surgical specialists to procedure types
            </p>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>• Cardiac specialists → heart surgery</li>
              <li>• Orthopedic experts → bone surgery</li>
              <li>• AI agents with procedure expertise</li>
            </ul>
          </div>

          <div className="bg-white rounded-lg border border-purple-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Shield className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900">Quality Validation</h3>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              Multi-layered quality checks against medical standards
            </p>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>• Medical accuracy scoring</li>
              <li>• Inter-annotator agreement</li>
              <li>• Golden dataset comparison</li>
            </ul>
          </div>

          <div className="bg-white rounded-lg border border-purple-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Activity className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900">Result Aggregation</h3>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              Intelligent consensus building from multiple experts
            </p>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>• Senior surgeon weighting</li>
              <li>• Conflict resolution algorithms</li>
              <li>• Confidence score calculation</li>
            </ul>
          </div>
        </div>

        {/* Pipeline Showcase */}
        <div className="mb-8">
          <SurgicalPipelineShowcase
            isRunning={isRunning}
            onStart={handleStart}
            onReset={handleReset}
          />
        </div>

        {/* Key Benefits */}
        <div className="bg-white rounded-lg border border-purple-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Why Our Surgical Annotation Matters</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-purple-900 mb-2">Medical Grade Quality</h4>
              <p className="text-sm text-gray-600">
                Every annotation is validated by board-certified surgeons and checked against verified medical datasets
              </p>
            </div>
            <div>
              <h4 className="font-medium text-purple-900 mb-2">Smart Expert Matching</h4>
              <p className="text-sm text-gray-600">
                Cardiac surgeons review heart procedures, orthopedic specialists handle bone surgery - the right expert for every case
              </p>
            </div>
            <div>
              <h4 className="font-medium text-purple-900 mb-2">Conflict Resolution</h4>
              <p className="text-sm text-gray-600">
                When experts disagree, our algorithms systematically resolve conflicts using evidence-based weighting
              </p>
            </div>
            <div>
              <h4 className="font-medium text-purple-900 mb-2">Safety First</h4>
              <p className="text-sm text-gray-600">
                Real-time safety monitoring and HIPAA compliance throughout the entire annotation process
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};