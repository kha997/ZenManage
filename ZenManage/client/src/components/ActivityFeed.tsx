import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageSquare, Send, Plus, Clock, User, FileText } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useToast } from '@/hooks/useToast';
import { createComment } from '@/api/dashboard';

interface Activity {
  type: 'comment' | 'task_update';
  id: string;
  content: string;
  author: {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
  } | null;
  project: { // Cho phép project có thể là null
    _id: string;
    name: string;
  } | null; 
  task?: {
    _id: string;
    title: string;
  };
  createdAt: string;
}

interface Project {
  _id: string;
  name: string;
}

interface ActivityFeedProps {
  activities: Activity[];
  projects: Project[];
  onActivityAdded?: () => void;
}

export function ActivityFeed({ activities, projects, onActivityAdded }: ActivityFeedProps) {
  const [isCommentDialogOpen, setIsCommentDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const [commentForm, setCommentForm] = useState({
    content: '',
    projectId: '',
    type: 'general' as 'project' | 'task' | 'general'
  });

  const handleCreateComment = async () => {
    try {
      if (!commentForm.content.trim() || !commentForm.projectId) {
        toast({
          title: "Validation Error",
          description: "Please enter a comment and select a project",
          variant: "destructive",
        });
        return;
      }

      setLoading(true);
      await createComment({
        content: commentForm.content.trim(),
        projectId: commentForm.projectId,
        type: commentForm.type
      });

      toast({
        title: "Success",
        description: "Comment added successfully",
      });

      setCommentForm({
        content: '',
        projectId: '',
        type: 'general'
      });
      setIsCommentDialogOpen(false);
      onActivityAdded?.();

    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add comment",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'comment':
        return <MessageSquare className="h-4 w-4 text-blue-500" />;
      case 'task_update':
        return <FileText className="h-4 w-4 text-green-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getActivityTypeLabel = (type: string) => {
    switch (type) {
      case 'comment':
        return 'Comment';
      case 'task_update':
        return 'Task Update';
      default:
        return 'Activity';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Team Activity ({activities.length})
          </CardTitle>
          <Dialog open={isCommentDialogOpen} onOpenChange={setIsCommentDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                Add Comment
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add Team Comment</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="comment-project">Project *</Label>
                  <Select value={commentForm.projectId} onValueChange={(value) => setCommentForm(prev => ({ ...prev, projectId: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select project" />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.map((project) => (
                        <SelectItem key={project._id} value={project._id}>
                          {project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="comment-type">Type</Label>
                  <Select value={commentForm.type} onValueChange={(value: 'project' | 'task' | 'general') => setCommentForm(prev => ({ ...prev, type: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="project">Project</SelectItem>
                      <SelectItem value="task">Task</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="comment-content">Comment *</Label>
                  <Textarea
                    id="comment-content"
                    placeholder="Enter your comment..."
                    value={commentForm.content}
                    onChange={(e) => setCommentForm(prev => ({ ...prev, content: e.target.value }))}
                    rows={4}
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button variant="outline" onClick={() => setIsCommentDialogOpen(false)} disabled={loading}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateComment} disabled={loading}>
                    {loading ? 'Adding...' : 'Add Comment'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MessageSquare className="mx-auto h-12 w-12 mb-4" />
            <p>No recent activity</p>
            <p className="text-sm">Team comments and updates will appear here</p>
          </div>
        ) : (
          <ScrollArea className="h-96">
            <div className="space-y-4">
              {activities.map((activity) => (
                <div key={`${activity.type}-${activity.id}`} className="flex gap-3 p-3 rounded-lg border bg-card">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={activity.author?.avatar} alt={activity.author?.name || 'Unknown User'} />
                    <AvatarFallback className="text-xs">
                      {activity.author?.name?.split(' ').map(n => n[0]).join('') || '??'}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {getActivityIcon(activity.type)}
                      <span className="text-sm font-medium">{activity.author?.name || 'Unknown User'}</span>
                      <Badge variant="secondary" className="text-xs">
                        {getActivityTypeLabel(activity.type)}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-2">
                      {activity.content}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {/* ✅ SỬA LỖI: Dùng optional chaining và fallback */}
                        <span>{activity.project?.name || 'No Project'}</span>
                      </div>
                      {activity.task && (
                        <div className="flex items-center gap-1">
                          <FileText className="h-3 w-3" />
                          <span>{activity.task.title}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}