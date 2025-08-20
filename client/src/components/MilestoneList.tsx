import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Calendar, DollarSign, CheckCircle, Clock, AlertCircle, Trash2 } from 'lucide-react';
import { Milestone } from '@/types';
import { format, formatDistanceToNow } from 'date-fns';

interface MilestoneListProps {
  milestones: Milestone[];
  onStatusUpdate: (milestoneId: string, status: string) => Promise<void>;
  onDelete: (milestoneId: string) => Promise<void>;
  loading?: boolean;
}

export function MilestoneList({ milestones, onStatusUpdate, onDelete, loading = false }: MilestoneListProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [milestoneToDelete, setMilestoneToDelete] = useState<Milestone | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'overdue':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'overdue':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const handleStatusUpdate = async (milestone: Milestone, newStatus: string) => {
    try {
      setUpdatingStatus(milestone._id);
      await onStatusUpdate(milestone._id, newStatus);
    } catch (error) {
      console.error('Status update error:', error);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleDeleteClick = (milestone: Milestone) => {
    setMilestoneToDelete(milestone);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!milestoneToDelete) return;

    try {
      setDeleting(true);
      await onDelete(milestoneToDelete._id);
      setDeleteDialogOpen(false);
      setMilestoneToDelete(null);
    } catch (error) {
      console.error('Delete error:', error);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="text-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Loading milestones...</p>
        </div>
      </div>
    );
  }

  if (milestones.length === 0) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-gray-200/50">
        <CardContent className="p-8 text-center">
          <div className="text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No milestones yet</h3>
            <p>Add your first milestone to track project progress</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {milestones.map((milestone) => (
        <Card key={milestone._id} className="bg-white/80 backdrop-blur-sm border-gray-200/50">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold text-lg">{milestone.name}</h3>
                  <Badge className={getStatusColor(milestone.status)}>
                    <span className="flex items-center gap-1">
                      {getStatusIcon(milestone.status)}
                      {milestone.status}
                    </span>
                  </Badge>
                </div>
                
                <p className="text-muted-foreground mb-4">{milestone.description}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-blue-600" />
                    <div>
                      <p className="text-muted-foreground">Due Date</p>
                      <p className="font-medium">
                        {format(new Date(milestone.dueDate), 'MMM dd, yyyy')}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(milestone.dueDate), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <div>
                      <p className="text-muted-foreground">Amount</p>
                      <p className="font-medium">${milestone.amount.toLocaleString()}</p>
                    </div>
                  </div>
                  
                  {milestone.completedDate && (
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <div>
                        <p className="text-muted-foreground">Completed</p>
                        <p className="font-medium">
                          {format(new Date(milestone.completedDate), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-2 ml-4">
                {milestone.status === 'pending' && (
                  <Button
                    size="sm"
                    onClick={() => handleStatusUpdate(milestone, 'completed')}
                    disabled={updatingStatus === milestone._id}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {updatingStatus === milestone._id ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Complete
                      </>
                    )}
                  </Button>
                )}
                
                {milestone.status === 'completed' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStatusUpdate(milestone, 'pending')}
                    disabled={updatingStatus === milestone._id}
                  >
                    {updatingStatus === milestone._id ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    ) : (
                      <>
                        <Clock className="h-4 w-4 mr-1" />
                        Reopen
                      </>
                    )}
                  </Button>
                )}
                
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDeleteClick(milestone)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Milestone</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{milestoneToDelete?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}