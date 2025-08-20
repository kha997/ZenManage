import { useState, useEffect } from 'react';
import { Bell, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuHeader,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getNotifications, markNotificationAsRead, deleteNotification } from '@/api/notifications';
import { Notification } from '@/types';
import { useToast } from '@/hooks/useToast';
import { formatDistanceToNow } from 'date-fns';

export function NotificationDropdown() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    console.log('=== NOTIFICATION DROPDOWN MOUNT ===');
    console.log('Component mounted, loading notifications...');
    loadNotifications();
  }, []);

  // Add a periodic refresh to check for new notifications
  useEffect(() => {
    console.log('=== NOTIFICATION DROPDOWN: SETTING UP PERIODIC REFRESH ===');
    const interval = setInterval(() => {
      console.log('=== NOTIFICATION DROPDOWN: PERIODIC REFRESH ===');
      loadNotifications();
    }, 30000); // Refresh every 30 seconds

    return () => {
      console.log('=== NOTIFICATION DROPDOWN: CLEARING PERIODIC REFRESH ===');
      clearInterval(interval);
    };
  }, []);

  const loadNotifications = async () => {
    try {
      console.log('=== NOTIFICATION DROPDOWN LOAD START ===');
      console.log('Starting to load notifications...');
      console.log('Current time:', new Date().toISOString());

      setLoading(true);
      console.log('Loading state set to true');

      console.log('About to call getNotifications API...');
      const response = await getNotifications() as { notifications: Notification[] };
      console.log('✅ getNotifications API call successful');
      console.log('Response received:', response);
      console.log('Notifications count:', response.notifications?.length || 0);
      console.log('Current time after API call:', new Date().toISOString());

      if (response.notifications) {
        console.log('Notifications details:');
        response.notifications.forEach((notif, index) => {
          console.log(`  ${index + 1}. ${notif.title} - ${notif.read ? 'READ' : 'UNREAD'} - ${notif.createdAt}`);
        });
      }

      setNotifications(response.notifications);
      console.log('Notifications state updated');

    } catch (error) {
      console.error('=== NOTIFICATION DROPDOWN LOAD ERROR ===');
      console.error('Error type:', error.constructor.name);
      console.error('Error message:', error.message);
      console.error('Full error:', error);

      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load notifications",
        variant: "destructive",
      });
    } finally {
      console.log('Setting loading to false...');
      setLoading(false);
      console.log('Loading state set to false');
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      console.log('=== NOTIFICATION MARK AS READ START ===');
      console.log('Marking notification as read:', notificationId);

      await markNotificationAsRead(notificationId);
      console.log('✅ Mark as read API call successful');

      setNotifications(prev =>
        prev.map(n => n._id === notificationId ? { ...n, read: true } : n)
      );
      console.log('Notification state updated');

    } catch (error) {
      console.error('=== NOTIFICATION MARK AS READ ERROR ===');
      console.error('Error:', error);

      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to mark notification as read",
        variant: "destructive",
      });
    }
  };

  const handleDeleteNotification = async (notificationId: string) => {
    try {
      console.log('=== NOTIFICATION DELETE START ===');
      console.log('Deleting notification:', notificationId);

      await deleteNotification(notificationId);
      console.log('✅ Delete notification API call successful');

      setNotifications(prev => prev.filter(n => n._id !== notificationId));
      console.log('Notification removed from state');

      toast({
        title: "Success",
        description: "Notification deleted successfully",
      });
    } catch (error) {
      console.error('=== NOTIFICATION DELETE ERROR ===');
      console.error('Error:', error);

      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete notification",
        variant: "destructive",
      });
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return '⚠️';
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      default:
        return 'ℹ️';
    }
  };

  console.log('=== NOTIFICATION DROPDOWN RENDER ===');
  console.log('Current state:', {
    notificationsCount: notifications.length,
    unreadCount,
    loading
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="relative"
          onClick={() => {
            console.log('=== NOTIFICATION DROPDOWN: MANUAL REFRESH ON CLICK ===');
            loadNotifications();
          }}
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold">Notifications</h3>
          {unreadCount > 0 && (
            <Badge variant="secondary">{unreadCount} new</Badge>
          )}
        </div>
        <ScrollArea className="h-96">
          {loading ? (
            <div className="p-4 text-center text-muted-foreground">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">
              No notifications
            </div>
          ) : (
            <div className="space-y-1">
              {notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`p-3 hover:bg-gray-50 transition-colors ${
                    !notification.read ? 'bg-blue-50/50 border-l-2 border-l-blue-500' : ''
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm">{getNotificationIcon(notification.type)}</span>
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {notification.title}
                        </p>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                    <div className="flex items-center space-x-1 ml-2">
                      {!notification.read && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMarkAsRead(notification._id)}
                          className="h-6 w-6 p-0"
                          title="Mark as read"
                        >
                          <Check className="h-3 w-3" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteNotification(notification._id)}
                        className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                        title="Delete notification"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}