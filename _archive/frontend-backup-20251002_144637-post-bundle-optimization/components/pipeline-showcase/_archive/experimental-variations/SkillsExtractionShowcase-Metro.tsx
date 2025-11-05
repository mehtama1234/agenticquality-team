import React, { useState } from 'react';

import { motion } from 'framer-motion';
import {
  Activity,
  Briefcase,
  Circle,
  Clock,
  Database,
  Package,
  Shield,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';

interface MetroStation {
  id: string;
  name: string;
  line: 'workflow' | 'skills';
  position: number;
  connections: string[];
  staff: { role: string; count: number; emoji: string }[];
}

const SkillsExtractionShowcaseMetro: React.FC = () => {
  const [selectedStation, setSelectedStation] = useState<string | null>(null);

  const stations: MetroStation[] = [
    {
      id: 'data-prep',
      name: 'Data Preparation',
      line: 'workflow',
      position: 0,
      connections: ['annotation'],
      staff: [{ role: 'Data Engineer', count: 1, emoji: '⚙️' }],
    },
    {
      id: 'annotation',
      name: 'Annotation Station',
      line: 'workflow',
      position: 1,
      connections: ['data-prep', 'quality-hub', 'review'],
      staff: [
        { role: 'Lead Annotator', count: 1, emoji: '👨‍⚕️' },
        { role: 'Medical Annotators', count: 5, emoji: '👥' },
      ],
    },
    {
      id: 'quality-hub',
      name: 'Quality Control Hub',
      line: 'workflow',
      position: 2,
      connections: ['annotation', 'review', 'compliance-junction'],
      staff: [{ role: 'QA Reviewers', count: 2, emoji: '🔍' }],
    },
    {
      id: 'review',
      name: 'Review Terminal',
      line: 'workflow',
      position: 3,
      connections: ['annotation', 'quality-hub', 'delivery'],
      staff: [{ role: 'Lead', count: 1, emoji: '👨‍⚕️' }],
    },
    {
      id: 'delivery',
      name: 'Delivery End Station',
      line: 'workflow',
      position: 4,
      connections: ['review'],
      staff: [],
    },
    {
      id: 'compliance-junction',
      name: 'Compliance Junction',
      line: 'skills',
      position: 2.5,
      connections: ['quality-hub'],
      staff: [{ role: 'Compliance Officer', count: 1, emoji: '🛡️' }],
    },
  ];

  const getLineColor = (line: string) => {
    return line === 'workflow' ? 'bg-purple-500' : 'bg-purple-300';
  };

  const getStationPosition = (station: MetroStation) => {
    const baseX = station.line === 'workflow' ? 50 : 50;
    const y =
      station.line === 'workflow' ? 20 + station.position * 15 : 40 + (station.position - 2) * 15;
    return { x: baseX, y };
  };

  const totalStaff = stations.reduce(
    (sum, station) => sum + station.staff.reduce((s, role) => s + role.count, 0),
    0
  );

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 p-8">
      {/* Metro Map Header */}
      <div className="text-center">
        <h2 className="text-3xl font-light text-gray-900 mb-2">Team Metro Map</h2>
        <p className="text-gray-500">
          Navigate your workflow with the right people at each station
        </p>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-8 mb-8">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-purple-500" />
          <span className="text-sm">Main Workflow Line</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-purple-300" />
          <span className="text-sm">Support Line</span>
        </div>
        <div className="flex items-center gap-2">
          <Circle className="w-4 h-4" />
          <span className="text-sm">{totalStaff} Total Staff</span>
        </div>
      </div>

      {/* Metro Map */}
      <div className="relative h-[400px] bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl overflow-hidden">
        {/* Grid Pattern */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, #000 0, #000 1px, transparent 1px, transparent 40px), repeating-linear-gradient(90deg, #000 0, #000 1px, transparent 1px, transparent 40px)',
          }}
        />

        {/* Connections */}
        <svg className="absolute inset-0 pointer-events-none">
          {stations.map((station) =>
            station.connections.map((targetId) => {
              const target = stations.find((s) => s.id === targetId);
              if (!target || stations.indexOf(target) <= stations.indexOf(station)) return null;

              const startPos = getStationPosition(station);
              const endPos = getStationPosition(target);

              return (
                <motion.line
                  key={`${station.id}-${targetId}`}
                  x1={`${startPos.x}%`}
                  y1={`${startPos.y}%`}
                  x2={`${endPos.x}%`}
                  y2={`${endPos.y}%`}
                  stroke={station.line === target.line ? '#9333ea' : '#a855f7'}
                  strokeWidth="3"
                  strokeDasharray={station.line !== target.line ? '5,5' : '0'}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1, delay: stations.indexOf(station) * 0.1 }}
                />
              );
            })
          )}
        </svg>

        {/* Stations */}
        {stations.map((station, idx) => {
          const pos = getStationPosition(station);
          const isSelected = selectedStation === station.id;

          return (
            <motion.div
              key={station.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer"
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              onClick={() => setSelectedStation(isSelected ? null : station.id)}
            >
              {/* Station Circle */}
              <motion.div
                whileHover={{ scale: 1.1 }}
                className={`
                  w-16 h-16 rounded-full bg-white border-4 flex items-center justify-center shadow-lg
                  ${isSelected ? 'ring-4 ring-offset-2 ring-purple-300' : ''}
                  ${getLineColor(station.line).replace('bg-', 'border-')}
                `}
              >
                {station.staff.length > 0 ? (
                  <div className="text-2xl">{station.staff[0].emoji}</div>
                ) : (
                  <Package className="w-6 h-6 text-gray-400" />
                )}
              </motion.div>

              {/* Station Name */}
              <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 text-center whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">{station.name}</div>
                {station.staff.length > 0 && (
                  <div className="text-xs text-gray-500">
                    {station.staff.reduce((sum, role) => sum + role.count, 0)} people
                  </div>
                )}
              </div>

              {/* Staff Details (on selection) */}
              {isSelected && station.staff.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute bottom-full mb-4 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg p-3 whitespace-nowrap"
                >
                  {station.staff.map((role) => (
                    <div key={role.role} className="flex items-center gap-2 text-sm">
                      <span>{role.emoji}</span>
                      <span>
                        {role.count}× {role.role}
                      </span>
                    </div>
                  ))}
                </motion.div>
              )}
            </motion.div>
          );
        })}

        {/* Journey Progress Indicator */}
        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-white rounded-lg p-4 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Journey Progress</span>
              <span className="text-sm text-gray-500">Data → Delivery</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '40%' }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-purple-500 to-purple-300"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Station Details Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stations
          .filter((s) => s.staff.length > 0)
          .map((station, idx) => (
            <motion.div
              key={station.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + idx * 0.1 }}
              className="bg-white p-4 rounded-lg border border-gray-200"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-2 h-2 rounded-full ${getLineColor(station.line)}`} />
                <h4 className="font-medium text-sm">{station.name}</h4>
              </div>
              {station.staff.map((role) => (
                <div
                  key={role.role}
                  className="flex items-center justify-between text-xs text-gray-600"
                >
                  <span>
                    {role.emoji} {role.role}
                  </span>
                  <span className="font-medium">{role.count}</span>
                </div>
              ))}
            </motion.div>
          ))}
      </div>

      {/* Metro Tips */}
      <div className="flex items-center justify-center gap-4 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4" />
          <span>Click stations to see staff details</span>
        </div>
        <div className="text-gray-300">•</div>
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          <span>Optimized team placement for efficiency</span>
        </div>
      </div>
    </div>
  );
};

export default SkillsExtractionShowcaseMetro;
