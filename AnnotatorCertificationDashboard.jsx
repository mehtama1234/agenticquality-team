import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, ScatterPlot, Scatter, Area, AreaChart
} from 'recharts';
import {
  Card, CardHeader, CardTitle, CardContent,
  Tabs, TabsContent, TabsList, TabsTrigger,
  Badge, Progress, Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const AnnotatorCertificationDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [selectedAnnotator, setSelectedAnnotator] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load the extracted dashboard data
    fetch('/isaac_emerald_annotator_dashboard_data.json')
      .then(response => response.json())
      .then(data => {
        setDashboardData(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error loading dashboard data:', error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-screen">
      <div className="text-lg">Loading annotator data...</div>
    </div>;
  }

  if (!dashboardData) {
    return <div className="flex items-center justify-center h-screen">
      <div className="text-lg text-red-500">Error loading data</div>
    </div>;
  }

  const MetricsOverview = () => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Annotators</CardTitle>
          <Badge variant="secondary">{dashboardData.annotatorMetrics.totalAnnotators}</Badge>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{dashboardData.annotatorMetrics.totalAnnotators}</div>
          <p className="text-xs text-muted-foreground">Active certified annotators</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
          <Badge variant="secondary">{dashboardData.annotatorMetrics.totalTasks.toLocaleString()}</Badge>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{dashboardData.annotatorMetrics.totalTasks.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">Completed annotation tasks</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg Tasks/Annotator</CardTitle>
          <Badge variant="secondary">{Math.round(dashboardData.annotatorMetrics.averageTasksPerAnnotator)}</Badge>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{Math.round(dashboardData.annotatorMetrics.averageTasksPerAnnotator)}</div>
          <p className="text-xs text-muted-foreground">Average productivity</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Certified</CardTitle>
          <Badge variant="success">{dashboardData.trainingEffectiveness.totalCertified}</Badge>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{dashboardData.trainingEffectiveness.totalCertified}</div>
          <p className="text-xs text-muted-foreground">Fully certified annotators</p>
        </CardContent>
      </Card>
    </div>
  );

  const PerformanceAnalysis = () => {
    const performanceChartData = dashboardData.performanceData
      .sort((a, b) => b.qualityScore - a.qualityScore)
      .slice(0, 20);

    return (
      <Card>
        <CardHeader>
          <CardTitle>Annotator Performance Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={performanceChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="annotatorId" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="qualityScore" fill="#4ade80" name="Quality Score %" />
              <Bar dataKey="errorRate" fill="#f87171" name="Error Rate %" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    );
  };

  const SkillProgression = () => {
    const selectedProgressionData = selectedAnnotator
      ? dashboardData.skillProgression.find(sp => sp.annotatorId === selectedAnnotator)
      : dashboardData.skillProgression[0];

    return (
      <Card>
        <CardHeader>
          <CardTitle>Skill Progression Tracking</CardTitle>
          <Select onValueChange={setSelectedAnnotator}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select annotator" />
            </SelectTrigger>
            <SelectContent>
              {dashboardData.skillProgression.slice(0, 10).map(sp => (
                <SelectItem key={sp.annotatorId} value={sp.annotatorId}>
                  Annotator {sp.annotatorId}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {selectedProgressionData && (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={selectedProgressionData.progressionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="skillLevel"
                  stroke="#8884d8"
                  strokeWidth={3}
                  name="Skill Level"
                />
                <Line
                  type="monotone"
                  dataKey="toolsUsed"
                  stroke="#82ca9d"
                  strokeWidth={2}
                  name="Tools Used"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    );
  };

  const CertificationStatus = () => {
    const certificationLevels = Object.entries(dashboardData.trainingEffectiveness.certificationLevels)
      .map(([level, count]) => ({ level, count }));

    const topCertified = dashboardData.certificationStatus
      .sort((a, b) => b.tasksCompleted - a.tasksCompleted)
      .slice(0, 10);

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Certification Level Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={certificationLevels}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ level, count }) => `${level}: ${count}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {certificationLevels.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Certified Annotators</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Annotator ID</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Tasks</TableHead>
                  <TableHead>Completion</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topCertified.map(annotator => (
                  <TableRow key={annotator.annotatorId}>
                    <TableCell className="font-medium">{annotator.annotatorId}</TableCell>
                    <TableCell>
                      <Badge variant={
                        annotator.level === 'Senior' ? 'default' :
                        annotator.level === 'Intermediate' ? 'secondary' :
                        annotator.level === 'Junior' ? 'outline' : 'destructive'
                      }>
                        {annotator.level}
                      </Badge>
                    </TableCell>
                    <TableCell>{annotator.tasksCompleted}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Progress value={annotator.completionRate} className="w-20" />
                        <span className="text-sm">{annotator.completionRate}%</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    );
  };

  const QualityTrends = () => {
    const trendData = dashboardData.qualityTrends
      .filter(qt => qt.errorTrend.length > 1)
      .slice(0, 10)
      .map(qt => ({
        annotatorId: qt.annotatorId,
        avgErrorRate: qt.averageErrorRate,
        avgConfidence: qt.averageConfidence,
        improvement: qt.errorTrend.length > 1 ?
          qt.errorTrend[0] - qt.errorTrend[qt.errorTrend.length - 1] : 0
      }));

    return (
      <Card>
        <CardHeader>
          <CardTitle>Quality Improvement Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="annotatorId" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="avgErrorRate"
                stackId="1"
                stroke="#ff7c7c"
                fill="#ff7c7c"
                fillOpacity={0.6}
                name="Avg Error Rate %"
              />
              <Area
                type="monotone"
                dataKey="avgConfidence"
                stackId="2"
                stroke="#82ca9d"
                fill="#82ca9d"
                fillOpacity={0.6}
                name="Avg Confidence"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    );
  };

  const TrainingEffectiveness = () => {
    const skillDistribution = [
      { skill: 'Tool Usage', value: dashboardData.trainingEffectiveness.skillDistribution.toolUsage },
      { skill: 'Complex Tasks', value: dashboardData.trainingEffectiveness.skillDistribution.complexTasks },
      { skill: 'Quality Control', value: dashboardData.trainingEffectiveness.skillDistribution.qualityControl }
    ];

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Skill Area Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={skillDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="skill" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Performers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardData.topPerformers.slice(0, 8).map(performer => (
                <div key={performer.annotatorId} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Badge variant="outline">#{performer.rank}</Badge>
                    <span className="font-medium">Annotator {performer.annotatorId}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">{performer.taskCount} tasks</span>
                    <Progress
                      value={(performer.taskCount / dashboardData.topPerformers[0].taskCount) * 100}
                      className="w-20"
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Annotator Certification & Training Dashboard</h1>
        <Badge variant="outline">Isaac Emerald Project</Badge>
      </div>

      <MetricsOverview />

      <Tabs defaultValue="performance" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="progression">Skill Progression</TabsTrigger>
          <TabsTrigger value="certification">Certification</TabsTrigger>
          <TabsTrigger value="quality">Quality Trends</TabsTrigger>
          <TabsTrigger value="training">Training Effectiveness</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="mt-6">
          <PerformanceAnalysis />
        </TabsContent>

        <TabsContent value="progression" className="mt-6">
          <SkillProgression />
        </TabsContent>

        <TabsContent value="certification" className="mt-6">
          <CertificationStatus />
        </TabsContent>

        <TabsContent value="quality" className="mt-6">
          <QualityTrends />
        </TabsContent>

        <TabsContent value="training" className="mt-6">
          <TrainingEffectiveness />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AnnotatorCertificationDashboard;