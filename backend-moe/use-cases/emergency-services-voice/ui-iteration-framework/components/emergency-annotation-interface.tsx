"use client"

import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertTriangle, Play, Pause, SkipForward, Volume2, Mic,
  Heart, Shield, Phone, Clock, Users, MapPin, Activity,
  Zap, Brain, Eye, CheckCircle, XCircle, RotateCcw,
  Headphones, Waves, Radio, Siren, UserX, Baby, Wheelchair
} from 'lucide-react'

// Shadcn UI Components
import { Button } from "./ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"
import { Badge } from "./ui/badge"
import { Progress } from "./ui/progress"
import { Slider } from "./ui/slider"
import { Switch } from "./ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs"
import { ScrollArea } from "./ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { Alert, AlertDescription, AlertTitle } from "./ui/alert"
import { Separator } from "./ui/separator"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog"

// Mock data for demonstration
const mockCallData = {
  callId: "CALL_2024_911_001",
  timestamp: "2024-01-15 14:32:15",
  duration: "03:42",
  phoneNumber: "(555) XXX-XXXX",
  location: {
    address: "123 Main Street, Apt 4B",
    city: "Springfield",
    confidence: 0.92,
    gpsCoords: { lat: 40.7128, lng: -74.0060 }
  },
  priority: "P1",
  callType: "medical_emergency"
}

interface EmergencyAnnotationInterfaceProps {
  callData?: typeof mockCallData
}

export function EmergencyAnnotationInterface({ callData = mockCallData }: EmergencyAnnotationInterfaceProps) {
  const [currentStage, setCurrentStage] = useState(1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [audioProgress, setAudioProgress] = useState(0)
  const [confidenceLevel, setConfidenceLevel] = useState([85])
  const [stressLevel, setStressLevel] = useState(7)
  const [threatDetected, setThreatDetected] = useState(false)
  const [criticalSounds, setCriticalSounds] = useState<string[]>([])
  const [speakerCount, setSpeakerCount] = useState(2)
  const [selectedTriage, setSelectedTriage] = useState("")

  const audioRef = useRef<HTMLAudioElement>(null)

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      if (isPlaying) {
        setCurrentTime(prev => prev + 1)
        setAudioProgress(prev => Math.min(prev + 0.5, 100))
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [isPlaying])

  const stageConfig = [
    { id: 1, name: "Pre-Flight", icon: Shield, color: "bg-blue-500", duration: 5 },
    { id: 2, name: "Context", icon: Eye, color: "bg-purple-500", duration: 10 },
    { id: 3, name: "Threat Assessment", icon: AlertTriangle, color: "bg-red-500", duration: 15 },
    { id: 4, name: "Acoustic Scene", icon: Waves, color: "bg-green-500", duration: 20 },
    { id: 5, name: "Speaker Analysis", icon: Users, color: "bg-orange-500", duration: 15 },
    { id: 6, name: "Medical Triage", icon: Heart, color: "bg-pink-500", duration: 25 },
    { id: 7, name: "Dispatch", icon: Radio, color: "bg-indigo-500", duration: 20 },
    { id: 8, name: "Quality Check", icon: CheckCircle, color: "bg-teal-500", duration: 10 }
  ]

  const priorityColors = {
    P1: "border-red-500 bg-red-50 text-red-900",
    P2: "border-orange-500 bg-orange-50 text-orange-900",
    P3: "border-yellow-500 bg-yellow-50 text-yellow-900",
    P4: "border-green-500 bg-green-50 text-green-900"
  }

  const togglePlayback = () => {
    setIsPlaying(!isPlaying)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Immersive Header */}
      <motion.div
        className="relative overflow-hidden bg-gradient-to-r from-red-600 via-red-700 to-red-800 shadow-2xl"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div className="relative px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <motion.div
                className="flex items-center space-x-3"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <div className="relative">
                  <Shield className="h-10 w-10 text-white" />
                  <motion.div
                    className="absolute -top-1 -right-1 h-4 w-4 bg-green-400 rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </div>
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Emergency Response Annotation Suite</h1>
                  <p className="text-red-100 text-sm">Every second saves lives • Call {callData.callId}</p>
                </div>
              </motion.div>
            </div>

            <div className="flex items-center space-x-6">
              <Badge className={`px-4 py-2 text-lg font-bold ${priorityColors[callData.priority as keyof typeof priorityColors]}`}>
                {callData.priority} - IMMEDIATE
              </Badge>
              <div className="text-right">
                <div className="text-2xl font-mono font-bold">{formatTime(currentTime)}</div>
                <div className="text-sm text-red-100">Session Duration</div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stage Progress Indicator */}
      <div className="border-b border-slate-700 bg-slate-800/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex space-x-1">
              {stageConfig.map((stage, index) => {
                const isActive = stage.id === currentStage
                const isCompleted = stage.id < currentStage
                const StageIcon = stage.icon

                return (
                  <motion.div
                    key={stage.id}
                    className={`relative flex items-center space-x-3 px-4 py-2 rounded-lg transition-all duration-300 ${
                      isActive
                        ? 'bg-white/10 ring-2 ring-white/20'
                        : isCompleted
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-slate-700/50 text-slate-400'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div className={`p-2 rounded-lg ${isActive ? stage.color : ''}`}>
                      <StageIcon className="h-5 w-5" />
                    </div>
                    <div className="hidden md:block">
                      <div className="text-sm font-medium">{stage.name}</div>
                      <div className="text-xs opacity-70">{stage.duration}s target</div>
                    </div>
                    {isActive && (
                      <motion.div
                        className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-400 to-purple-500"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: stage.duration }}
                      />
                    )}
                  </motion.div>
                )
              })}
            </div>

            <Button
              onClick={() => setCurrentStage(prev => Math.min(prev + 1, 8))}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
            >
              Next Stage <SkipForward className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex h-[calc(100vh-200px)]">
        {/* Immersive Audio Player Sidebar */}
        <div className="w-80 bg-slate-800/80 backdrop-blur-sm border-r border-slate-700 flex flex-col">
          <div className="p-6 border-b border-slate-700">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Headphones className="mr-2 h-5 w-5 text-blue-400" />
              Audio Control Center
            </h3>

            {/* 3D Audio Visualizer */}
            <div className="relative h-32 bg-gradient-to-b from-slate-700 to-slate-800 rounded-lg mb-4 overflow-hidden">
              <motion.div
                className="absolute inset-0 flex items-end justify-center space-x-1 p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {Array.from({ length: 32 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-2 bg-gradient-to-t from-blue-500 to-purple-500 rounded-full"
                    style={{ height: `${Math.random() * 80 + 20}%` }}
                    animate={{
                      height: isPlaying
                        ? [`${Math.random() * 80 + 20}%`, `${Math.random() * 80 + 20}%`]
                        : "20%"
                    }}
                    transition={{
                      duration: 0.5,
                      repeat: isPlaying ? Infinity : 0,
                      repeatType: "reverse"
                    }}
                  />
                ))}
              </motion.div>

              {/* Emotional overlay */}
              <div className="absolute top-2 left-2">
                <Badge variant="outline" className="text-xs border-red-400 text-red-400">
                  High Stress Detected
                </Badge>
              </div>
            </div>

            {/* Playback Controls */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Button
                  size="lg"
                  onClick={togglePlayback}
                  className={`${isPlaying ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'} rounded-full w-14 h-14 p-0`}
                >
                  {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                </Button>

                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm">
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                  <span className="text-sm font-mono">{callData.duration}</span>
                </div>
              </div>

              {/* Progress Bar with Markers */}
              <div className="space-y-2">
                <div className="relative">
                  <Progress value={audioProgress} className="h-3" />
                  <div className="absolute top-0 left-1/4 w-0.5 h-3 bg-red-400"></div>
                  <div className="absolute top-0 left-3/4 w-0.5 h-3 bg-yellow-400"></div>
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Critical moments marked</span>
                  <span>{Math.round(audioProgress)}%</span>
                </div>
              </div>

              {/* Quick Sound Markers */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Quick Sound Tags</label>
                <div className="grid grid-cols-2 gap-2">
                  {['🔫 Gunshot', '😱 Screaming', '💔 Medical', '🚨 Siren'].map((sound) => (
                    <Button
                      key={sound}
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (!criticalSounds.includes(sound)) {
                          setCriticalSounds([...criticalSounds, sound])
                        }
                      }}
                      className="text-xs h-8 border-slate-600 hover:border-slate-500"
                    >
                      {sound}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Call Context Cards */}
          <ScrollArea className="flex-1 p-6">
            <div className="space-y-4">
              <Card className="bg-slate-700/50 border-slate-600">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center">
                    <MapPin className="mr-2 h-4 w-4 text-blue-400" />
                    Location Context
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-sm">
                    <div className="font-medium">{callData.location.address}</div>
                    <div className="text-slate-400">{callData.location.city}</div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">Confidence</span>
                    <Badge variant="outline" className="text-green-400 border-green-400">
                      {(callData.location.confidence * 100).toFixed(0)}%
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-700/50 border-slate-600">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center">
                    <Activity className="mr-2 h-4 w-4 text-purple-400" />
                    Call Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Stress Level</span>
                      <Badge variant="destructive">{stressLevel}/10</Badge>
                    </div>
                    <Progress value={stressLevel * 10} className="h-2" />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Speaker Count</span>
                      <Badge variant="outline">{speakerCount}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </ScrollArea>
        </div>

        {/* Main Annotation Interface */}
        <div className="flex-1 flex flex-col">
          <Tabs value={currentStage.toString()} className="flex-1 flex flex-col">
            <div className="px-8 py-6 flex-1 overflow-hidden">
              <AnimatePresence mode="wait">
                {/* Stage 3: Threat Assessment */}
                {currentStage === 3 && (
                  <motion.div
                    key="threat-assessment"
                    initial={{ opacity: 0, x: 100 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ duration: 0.5 }}
                    className="h-full space-y-6"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-3xl font-bold flex items-center">
                        <AlertTriangle className="mr-3 h-8 w-8 text-red-500" />
                        Rapid Threat Triage
                      </h2>
                      <Badge variant="outline" className="text-red-400 border-red-400 animate-pulse">
                        15 second target
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100%-100px)]">
                      {/* Primary Threat Assessment */}
                      <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm">
                        <CardHeader>
                          <CardTitle className="text-xl text-red-400">
                            🚨 Immediate Danger Assessment
                          </CardTitle>
                          <CardDescription>
                            Is someone in immediate physical danger right now?
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          <div className="grid grid-cols-1 gap-4">
                            {[
                              { value: "active", label: "Yes - Active Danger", color: "bg-red-500", icon: "🔴" },
                              { value: "imminent", label: "Yes - Imminent Threat", color: "bg-orange-500", icon: "🟠" },
                              { value: "no", label: "No Immediate Danger", color: "bg-green-500", icon: "🟢" }
                            ].map((option) => (
                              <motion.div
                                key={option.value}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                              >
                                <Button
                                  variant={threatDetected === (option.value !== "no") ? "default" : "outline"}
                                  className={`w-full h-16 text-left justify-start text-lg ${
                                    threatDetected === (option.value !== "no") ? option.color : ""
                                  }`}
                                  onClick={() => setThreatDetected(option.value !== "no")}
                                >
                                  <span className="mr-3 text-2xl">{option.icon}</span>
                                  {option.label}
                                </Button>
                              </motion.div>
                            ))}
                          </div>

                          {/* Confidence Slider */}
                          <div className="space-y-3">
                            <label className="text-sm font-medium flex items-center">
                              <Brain className="mr-2 h-4 w-4" />
                              Your Confidence Level
                            </label>
                            <Slider
                              value={confidenceLevel}
                              onValueChange={setConfidenceLevel}
                              max={100}
                              step={5}
                              className="w-full"
                            />
                            <div className="flex justify-between text-xs text-slate-400">
                              <span>Uncertain</span>
                              <span className="font-bold text-lg text-white">{confidenceLevel[0]}%</span>
                              <span>Certain</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* AI Copilot Assistant */}
                      <Card className="bg-gradient-to-br from-purple-900/50 to-blue-900/50 border-purple-500/50 backdrop-blur-sm">
                        <CardHeader>
                          <CardTitle className="text-xl text-purple-300 flex items-center">
                            <Zap className="mr-2 h-5 w-5" />
                            ARIA AI Copilot
                          </CardTitle>
                          <CardDescription className="text-purple-200">
                            AI-powered insights and suggestions
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <Alert className="border-yellow-500/50 bg-yellow-500/10">
                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                            <AlertTitle className="text-yellow-300">AI Detection</AlertTitle>
                            <AlertDescription className="text-yellow-200">
                              Weapon mentioned at 1:34 - "he has a knife"
                            </AlertDescription>
                          </Alert>

                          <Alert className="border-blue-500/50 bg-blue-500/10">
                            <Heart className="h-4 w-4 text-blue-500" />
                            <AlertTitle className="text-blue-300">Medical Pattern</AlertTitle>
                            <AlertDescription className="text-blue-200">
                              Cardiac symptoms detected - chest pain, difficulty breathing
                            </AlertDescription>
                          </Alert>

                          <div className="space-y-3">
                            <div className="text-sm font-medium text-purple-300">Quick Actions</div>
                            <div className="grid grid-cols-1 gap-2">
                              <Button
                                variant="ghost"
                                className="justify-start h-auto py-3 text-left hover:bg-purple-500/20"
                                onClick={() => setThreatDetected(true)}
                              >
                                <div>
                                  <div className="font-medium">Accept AI Suggestion</div>
                                  <div className="text-xs text-slate-400">Mark as active threat with weapon</div>
                                </div>
                              </Button>
                              <Button
                                variant="ghost"
                                className="justify-start h-auto py-3 text-left hover:bg-blue-500/20"
                              >
                                <div>
                                  <div className="font-medium">Flag for Expert Review</div>
                                  <div className="text-xs text-slate-400">Escalate to senior annotator</div>
                                </div>
                              </Button>
                            </div>
                          </div>

                          {/* Voice Command Indicator */}
                          <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                            <div className="flex items-center">
                              <Mic className="h-4 w-4 text-green-400 mr-2" />
                              <span className="text-sm">Voice Commands Active</span>
                            </div>
                            <Badge variant="outline" className="text-green-400 border-green-400">
                              Say "Critical"
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </motion.div>
                )}

                {/* Stage 6: Medical Triage */}
                {currentStage === 6 && (
                  <motion.div
                    key="medical-triage"
                    initial={{ opacity: 0, x: 100 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ duration: 0.5 }}
                    className="h-full space-y-6"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-3xl font-bold flex items-center">
                        <Heart className="mr-3 h-8 w-8 text-pink-500" />
                        Virtual Paramedic Assistant
                      </h2>
                      <Badge variant="outline" className="text-pink-400 border-pink-400">
                        START Triage Protocol
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100%-100px)]">
                      {/* 3D Body Diagram */}
                      <Card className="bg-slate-800/50 border-slate-700">
                        <CardHeader>
                          <CardTitle className="text-lg">Injury Mapping</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="relative h-80 bg-gradient-to-b from-slate-700 to-slate-800 rounded-lg flex items-center justify-center">
                            <div className="text-center space-y-4">
                              <div className="w-16 h-40 bg-gradient-to-b from-blue-400 to-blue-600 rounded-full relative mx-auto">
                                {/* Clickable body parts */}
                                <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-8 h-8 bg-pink-500 rounded-full opacity-75 animate-pulse cursor-pointer" title="Head injury reported" />
                                <div className="absolute top-16 left-1/2 transform -translate-x-1/2 w-12 h-8 bg-red-500 rounded opacity-75 animate-pulse cursor-pointer" title="Chest pain" />
                              </div>
                              <Button variant="outline" size="sm">
                                Rotate 3D Model
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Triage Assessment */}
                      <Card className="bg-slate-800/50 border-slate-700">
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center">
                            <Activity className="mr-2 h-5 w-5 text-green-400" />
                            Vital Signs Assessment
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {/* AVPU Scale */}
                          <div className="space-y-3">
                            <label className="text-sm font-medium">Consciousness (AVPU)</label>
                            <Select value={selectedTriage} onValueChange={setSelectedTriage}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select consciousness level" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="alert">Alert - Responsive and aware</SelectItem>
                                <SelectItem value="verbal">Verbal - Responds to voice</SelectItem>
                                <SelectItem value="pain">Pain - Responds to pain only</SelectItem>
                                <SelectItem value="unresponsive">Unresponsive - No response</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Breathing Assessment */}
                          <div className="space-y-3">
                            <label className="text-sm font-medium">Breathing Status</label>
                            <div className="grid grid-cols-2 gap-2">
                              {[
                                { value: "normal", label: "Normal", color: "bg-green-500" },
                                { value: "labored", label: "Labored", color: "bg-yellow-500" },
                                { value: "rapid", label: "Rapid", color: "bg-orange-500" },
                                { value: "absent", label: "Not Breathing", color: "bg-red-500" }
                              ].map((option) => (
                                <Button
                                  key={option.value}
                                  variant="outline"
                                  size="sm"
                                  className="h-12"
                                >
                                  <div className="text-center">
                                    <div className={`w-3 h-3 rounded-full ${option.color} mx-auto mb-1`} />
                                    <div className="text-xs">{option.label}</div>
                                  </div>
                                </Button>
                              ))}
                            </div>
                          </div>

                          {/* Quick Symptom Tags */}
                          <div className="space-y-3">
                            <label className="text-sm font-medium">Reported Symptoms</label>
                            <div className="flex flex-wrap gap-2">
                              {['Chest Pain', 'Difficulty Breathing', 'Unconscious', 'Bleeding', 'Seizure'].map((symptom) => (
                                <Badge
                                  key={symptom}
                                  variant="outline"
                                  className="cursor-pointer hover:bg-slate-700"
                                >
                                  {symptom}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Triage Category */}
                      <Card className="bg-gradient-to-br from-red-900/50 to-pink-900/50 border-red-500/50">
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center">
                            <Siren className="mr-2 h-5 w-5 text-red-400" />
                            Triage Category
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-1 gap-3">
                            {[
                              { category: "immediate", label: "Immediate (Red)", color: "bg-red-500", desc: "Life-threatening" },
                              { category: "delayed", label: "Delayed (Yellow)", color: "bg-yellow-500", desc: "Urgent, not critical" },
                              { category: "minor", label: "Minor (Green)", color: "bg-green-500", desc: "Walking wounded" },
                              { category: "deceased", label: "Deceased (Black)", color: "bg-gray-700", desc: "No vital signs" }
                            ].map((option) => (
                              <motion.div
                                key={option.category}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                              >
                                <Button
                                  variant="outline"
                                  className="w-full h-16 justify-start border-slate-600 hover:border-slate-500"
                                >
                                  <div className={`w-4 h-4 rounded-full ${option.color} mr-3`} />
                                  <div className="text-left">
                                    <div className="font-medium">{option.label}</div>
                                    <div className="text-xs text-slate-400">{option.desc}</div>
                                  </div>
                                </Button>
                              </motion.div>
                            ))}
                          </div>

                          <Separator className="my-4" />

                          <Alert className="border-blue-500/50 bg-blue-500/10">
                            <Heart className="h-4 w-4 text-blue-500" />
                            <AlertTitle className="text-blue-300">Protocol Guidance</AlertTitle>
                            <AlertDescription className="text-blue-200">
                              Based on symptoms: Chest pain + breathing difficulty = Immediate (Red) category
                            </AlertDescription>
                          </Alert>
                        </CardContent>
                      </Card>
                    </div>
                  </motion.div>
                )}

                {/* Other stages would be implemented similarly... */}
                {currentStage !== 3 && currentStage !== 6 && (
                  <motion.div
                    key={`stage-${currentStage}`}
                    initial={{ opacity: 0, x: 100 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ duration: 0.5 }}
                    className="h-full flex items-center justify-center"
                  >
                    <Card className="bg-slate-800/50 border-slate-700 p-8 text-center">
                      <CardContent>
                        <div className="space-y-4">
                          <div className="text-6xl">{stageConfig[currentStage - 1]?.icon && React.createElement(stageConfig[currentStage - 1].icon, { className: "h-16 w-16 mx-auto text-blue-400" })}</div>
                          <h3 className="text-2xl font-bold">{stageConfig[currentStage - 1]?.name}</h3>
                          <p className="text-slate-400">
                            Stage {currentStage} implementation coming soon...
                          </p>
                          <Button onClick={() => setCurrentStage(prev => Math.min(prev + 1, 8))}>
                            Skip to Next Stage
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Tabs>

          {/* Floating Action Panel */}
          <motion.div
            className="sticky bottom-0 bg-slate-800/90 backdrop-blur-sm border-t border-slate-700 p-4"
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            transition={{ delay: 1, duration: 0.5 }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button variant="ghost" size="sm">
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Reset
                </Button>
                <Button variant="ghost" size="sm">
                  <Users className="mr-2 h-4 w-4" />
                  Get Help
                </Button>
              </div>

              <div className="flex items-center space-x-2">
                <Badge variant="outline" className="text-green-400 border-green-400">
                  Confidence: {confidenceLevel[0]}%
                </Badge>
                <Button
                  className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 px-8"
                  onClick={() => {
                    // Submit annotation
                    console.log('Annotation submitted')
                  }}
                >
                  Submit & Continue
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Ambient Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl" />
      </div>
    </div>
  )
}