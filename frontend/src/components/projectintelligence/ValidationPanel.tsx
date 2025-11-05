import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Edit3,
  Save,
  Undo
} from 'lucide-react';
import { Button } from '../ui/buttons/Button';
import { Badge } from '../ui/badge';

interface ValidationAction {
  type: 'approve' | 'reject' | 'modify' | 'request_evidence';
  reasoning: string;
  confidence: number;
  timestamp: string;
}

interface ProjectIntelligencePhase {
  id: string;
  name: string;
  description: string;
  status: 'completed' | 'in_progress' | 'pending';
  confidence: number;
  output: any;
  explainability: {
    reasoning: string;
    evidence: Array<{
      text: string;
      source: string;
      confidence: number;
      position?: { start: number; end: number };
    }>;
    alternatives: Array<{
      option: string;
      reasoning: string;
      confidence: number;
    }>;
  };
}

interface ValidationPanelProps {
  phases: ProjectIntelligencePhase[];
  onClose: () => void;
}

export const ValidationPanel: React.FC<ValidationPanelProps> = ({
  phases,
  onClose
}) => {
  const [selectedPhase, setSelectedPhase] = useState<string>(phases[0]?.id || '');
  const [validationActions, setValidationActions] = useState<Record<string, ValidationAction[]>>({});
  const [feedback, setFeedback] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editedReasoning, setEditedReasoning] = useState('');

  const currentPhase = phases.find(p => p.id === selectedPhase);

  const addValidationAction = (phaseId: string, action: Omit<ValidationAction, 'timestamp'>) => {
    const newAction: ValidationAction = {
      ...action,
      timestamp: new Date().toISOString()
    };

    setValidationActions(prev => ({
      ...prev,
      [phaseId]: [...(prev[phaseId] || []), newAction]
    }));
  };

  const getValidationStatus = (phaseId: string) => {
    const actions = validationActions[phaseId] || [];
    if (actions.length === 0) return 'pending';

    const lastAction = actions[actions.length - 1];
    return lastAction.type;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approve': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'reject': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'modify': return <Edit3 className="w-4 h-4 text-yellow-500" />;
      case 'request_evidence': return <AlertTriangle className="w-4 h-4 text-orange-500" />;
      default: return <AlertTriangle className="w-4 h-4 text-gray-400" />;
    }
  };

  const handleStartEdit = () => {
    if (currentPhase) {
      setEditedReasoning(currentPhase.explainability.reasoning);
      setIsEditing(true);
    }
  };

  const handleSaveEdit = () => {
    if (currentPhase && editedReasoning.trim()) {
      addValidationAction(currentPhase.id, {
        type: 'modify',
        reasoning: `Modified reasoning: ${editedReasoning}`,
        confidence: 0.9
      });
      setIsEditing(false);
      setEditedReasoning('');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="h-full flex flex-col bg-white"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-purple-200 bg-purple-50">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Validation Panel</h3>
          <Button
            onClick={onClose}
            variant="ghost"
            size="sm"
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Phase Selection */}
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="space-y-2">
          {phases.map((phase) => {
            const status = getValidationStatus(phase.id);
            const isSelected = selectedPhase === phase.id;

            return (
              <button
                key={phase.id}
                onClick={() => setSelectedPhase(phase.id)}
                className={`w-full text-left p-3 rounded-lg border transition-colors ${
                  isSelected
                    ? 'bg-purple-50 border-purple-200 text-purple-900'
                    : 'bg-white border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(status)}
                    <span className="font-medium text-sm">{phase.name}</span>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {Math.round(phase.confidence * 100)}%
                  </Badge>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Phase Details */}
      {currentPhase && (
        <div className="flex-1 overflow-y-auto">
          <div className="p-4 space-y-4">
            {/* Phase Info */}
            <div className="bg-gray-50 rounded-lg p-3">
              <h4 className="font-medium text-gray-900 mb-2">{currentPhase.name}</h4>
              <p className="text-sm text-gray-600 mb-3">{currentPhase.description}</p>

              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span>Status: {currentPhase.status}</span>
                <span>Confidence: {Math.round(currentPhase.confidence * 100)}%</span>
              </div>
            </div>

            {/* Reasoning Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h5 className="font-medium text-gray-900">AI Reasoning</h5>
                <Button
                  onClick={isEditing ? handleSaveEdit : handleStartEdit}
                  variant="ghost"
                  size="sm"
                  leftIcon={isEditing ? <Save className="w-3 h-3" /> : <Edit3 className="w-3 h-3" />}
                  className="text-purple-600 hover:text-purple-700"
                >
                  {isEditing ? 'Save' : 'Edit'}
                </Button>
              </div>

              {isEditing ? (
                <div className="space-y-2">
                  <textarea
                    value={editedReasoning}
                    onChange={(e) => setEditedReasoning(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    rows={4}
                    placeholder="Edit the reasoning..."
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={handleSaveEdit}
                      size="sm"
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      Save Changes
                    </Button>
                    <Button
                      onClick={() => setIsEditing(false)}
                      variant="outline"
                      size="sm"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-gray-200 rounded-lg p-3">
                  <p className="text-sm text-gray-700">{currentPhase.explainability.reasoning}</p>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="space-y-3">
              <h5 className="font-medium text-gray-900">Quick Validation</h5>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={() => addValidationAction(currentPhase.id, {
                    type: 'approve',
                    reasoning: 'Analysis approved by user',
                    confidence: 1.0
                  })}
                  variant="outline"
                  size="sm"
                  leftIcon={<ThumbsUp className="w-4 h-4" />}
                  className="text-green-600 border-green-200 hover:bg-green-50"
                >
                  Approve
                </Button>

                <Button
                  onClick={() => addValidationAction(currentPhase.id, {
                    type: 'reject',
                    reasoning: 'Analysis rejected by user',
                    confidence: 1.0
                  })}
                  variant="outline"
                  size="sm"
                  leftIcon={<ThumbsDown className="w-4 h-4" />}
                  className="text-red-600 border-red-200 hover:bg-red-50"
                >
                  Reject
                </Button>

                <Button
                  onClick={() => addValidationAction(currentPhase.id, {
                    type: 'request_evidence',
                    reasoning: 'Requesting additional evidence',
                    confidence: 0.5
                  })}
                  variant="outline"
                  size="sm"
                  leftIcon={<AlertTriangle className="w-4 h-4" />}
                  className="text-orange-600 border-orange-200 hover:bg-orange-50 col-span-2"
                >
                  Request More Evidence
                </Button>
              </div>
            </div>

            {/* Feedback Section */}
            <div className="space-y-3">
              <h5 className="font-medium text-gray-900">Additional Feedback</h5>

              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                rows={3}
                placeholder="Provide specific feedback or suggestions..."
              />

              <Button
                onClick={() => {
                  if (feedback.trim()) {
                    addValidationAction(currentPhase.id, {
                      type: 'modify',
                      reasoning: feedback,
                      confidence: 0.8
                    });
                    setFeedback('');
                  }
                }}
                disabled={!feedback.trim()}
                size="sm"
                leftIcon={<MessageSquare className="w-4 h-4" />}
                className="bg-purple-600 hover:bg-purple-700"
              >
                Submit Feedback
              </Button>
            </div>

            {/* Validation History */}
            {validationActions[currentPhase.id] && validationActions[currentPhase.id].length > 0 && (
              <div className="space-y-3">
                <h5 className="font-medium text-gray-900">Validation History</h5>

                <div className="space-y-2">
                  {validationActions[currentPhase.id].map((action, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        {getStatusIcon(action.type)}
                        <span className="text-sm font-medium capitalize">{action.type.replace('_', ' ')}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(action.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{action.reasoning}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Validation Status</span>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-green-500" />
              <span>{Object.values(validationActions).flat().filter(a => a.type === 'approve').length}</span>
            </div>
            <div className="flex items-center gap-1">
              <XCircle className="w-3 h-3 text-red-500" />
              <span>{Object.values(validationActions).flat().filter(a => a.type === 'reject').length}</span>
            </div>
            <div className="flex items-center gap-1">
              <Edit3 className="w-3 h-3 text-yellow-500" />
              <span>{Object.values(validationActions).flat().filter(a => a.type === 'modify').length}</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};