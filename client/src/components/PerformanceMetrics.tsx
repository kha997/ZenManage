import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { TrendingUp, Target, Clock, Award, CheckCircle, AlertTriangle } from 'lucide-react';

interface UserMetrics {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  completionRate: number;
  tasksCompletedThisWeek: number;
  avgCompletionTime: number;
  productivity: 'high' | 'medium' | 'low';
}

interface PerformanceMetricsProps {
  metrics: UserMetrics;
}

export function PerformanceMetrics({ metrics }: PerformanceMetricsProps) {
  const getProductivityColor = (productivity: string) => {
    switch (productivity) {
      case 'high': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getProductivityIcon = (productivity: string) => {
    switch (productivity) {
      case 'high': return <Award className="h-4 w-4" />;
      case 'medium': return <Target className="h-4 w-4" />;
      case 'low': return <AlertTriangle className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Performance Metrics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Completion Rate */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Task Completion Rate</span>
            <span className="text-sm text-muted-foreground">{metrics.completionRate}%</span>
          </div>
          <Progress value={metrics.completionRate} className="h-2" />
        </div>

        {/* Productivity Badge */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Productivity Level</span>
          <Badge className={getProductivityColor(metrics.productivity)} variant="outline">
            {getProductivityIcon(metrics.productivity)}
            <span className="ml-1 capitalize">{metrics.productivity}</span>
          </Badge>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center justify-center mb-1">
              <CheckCircle className="h-4 w-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-blue-600">{metrics.completedTasks}</div>
            <div className="text-xs text-muted-foreground">Completed</div>
          </div>

          <div className="text-center p-3 bg-orange-50 rounded-lg">
            <div className="flex items-center justify-center mb-1">
              <Clock className="h-4 w-4 text-orange-600" />
            </div>
            <div className="text-2xl font-bold text-orange-600">{metrics.inProgressTasks}</div>
            <div className="text-xs text-muted-foreground">In Progress</div>
          </div>
        </div>

        {/* Weekly Stats */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Tasks completed this week</span>
            <span className="text-sm font-medium">{metrics.tasksCompletedThisWeek}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Average completion time</span>
            <span className="text-sm font-medium">{metrics.avgCompletionTime} days</span>
          </div>

          {metrics.overdueTasks > 0 && (
            <div className="flex items-center justify-between p-2 bg-red-50 rounded-lg">
              <span className="text-sm text-red-700 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                Overdue tasks
              </span>
              <span className="text-sm font-medium text-red-700">{metrics.overdueTasks}</span>
            </div>
          )}
        </div>

        {/* Performance Insights */}
        <div className="pt-4 border-t">
          <h4 className="text-sm font-medium mb-2">Insights</h4>
          <div className="space-y-2 text-xs text-muted-foreground">
            {metrics.completionRate >= 80 && (
              <p className="text-green-600">🎉 Excellent completion rate! Keep up the great work.</p>
            )}
            {metrics.completionRate < 60 && (
              <p className="text-orange-600">📈 Focus on completing more tasks to improve your rate.</p>
            )}
            {metrics.overdueTasks > 0 && (
              <p className="text-red-600">⚠️ You have overdue tasks that need attention.</p>
            )}
            {metrics.tasksCompletedThisWeek > 5 && (
              <p className="text-blue-600">🚀 Very productive week! You completed {metrics.tasksCompletedThisWeek} tasks.</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}