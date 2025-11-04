/**
 * Simple Surgical Showcase Page
 * ============================
 *
 * Basic placeholder to demonstrate the universal shell working with surgical content.
 */

import React from 'react';
import { Heart, Activity, Bot, Target } from 'lucide-react';

export default function SurgicalShowcase() {
  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Surgical Robotics AI Platform
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Precision healthcare with intelligent surgical assistance
          </p>

          <div className="flex items-center justify-center gap-8 text-lg">
            <div className="flex items-center gap-2">
              <Heart className="w-6 h-6 text-green-600" />
              <span>98.5% Precision</span>
            </div>
            <div className="flex items-center gap-2">
              <Activity className="w-6 h-6 text-blue-600" />
              <span>60% Faster Recovery</span>
            </div>
            <div className="flex items-center gap-2">
              <Bot className="w-6 h-6 text-purple-600" />
              <span>AI-Powered</span>
            </div>
          </div>
        </div>

        {/* Demo Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-lg border border-green-200">
            <div className="flex items-center gap-3 mb-4">
              <Heart className="w-8 h-8 text-green-600" />
              <h3 className="text-xl font-semibold">Patient Care</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Real-time patient monitoring with AI-powered vital signs analysis and surgical progress tracking.
            </p>
            <div className="bg-green-50 p-3 rounded">
              <div className="text-sm text-green-700">
                <strong>3 Active Procedures</strong>
              </div>
              <div className="text-xs text-green-600">
                All patients stable, procedures on schedule
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg border border-blue-200">
            <div className="flex items-center gap-3 mb-4">
              <Bot className="w-8 h-8 text-blue-600" />
              <h3 className="text-xl font-semibold">Robotic Precision</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Sub-millimeter precision with AI guidance, real-time instrument control and automated workflows.
            </p>
            <div className="bg-blue-50 p-3 rounded">
              <div className="text-sm text-blue-700">
                <strong>8 Robotic Systems</strong>
              </div>
              <div className="text-xs text-blue-600">
                All systems operational, 99.7% uptime
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg border border-purple-200">
            <div className="flex items-center gap-3 mb-4">
              <Target className="w-8 h-8 text-purple-600" />
              <h3 className="text-xl font-semibold">Quality Assurance</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Comprehensive quality monitoring, outcome prediction, and continuous improvement analytics.
            </p>
            <div className="bg-purple-50 p-3 rounded">
              <div className="text-sm text-purple-700">
                <strong>95.2% Quality Score</strong>
              </div>
              <div className="text-xs text-purple-600">
                Trending upward, exceeding targets
              </div>
            </div>
          </div>
        </div>

        {/* Universal Shell Demo Notice */}
        <div className="mt-12 bg-gradient-to-r from-green-50 to-blue-50 p-6 rounded-lg border border-green-200">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              🏗️ Universal Shell Architecture Demo
            </h3>
            <p className="text-gray-700 text-sm">
              This surgical robotics interface uses the <strong>exact same UI components</strong> as the security-video platform.
              Only the data and configuration differ - demonstrating true universal shell architecture!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}