import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Home, 
  CalendarCheck, 
  FileText, 
  TrendingUp, 
  Mail, 
  Megaphone,
  Users,
  UserCog,
  BarChart3,
  DollarSign,
  Bot,
  Settings,
  Plus
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { ExtendedUser } from "@/types/auth";
import { useLocation } from "wouter";

interface NavigationItem {
  icon: any;
  label: string;
  path: string;
  key: string;
}

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const [location] = useLocation();

  useEffect(() => {
    const handleSidebarToggle = (event: CustomEvent) => {
      setIsOpen(event.detail.open);
    };

    window.addEventListener('toggle-sidebar', handleSidebarToggle as EventListener);
    return () => {
      window.removeEventListener('toggle-sidebar', handleSidebarToggle as EventListener);
    };
  }, []);

  const getNavigationItems = (): NavigationItem[] => {
    const role = user?.role || 'student';

    switch (role) {
      case 'student':
        return [
          { icon: Home, label: 'Dashboard', path: '/student', key: 'dashboard' },
          { icon: CalendarCheck, label: 'Attendance', path: '/student/attendance', key: 'attendance' },
          { icon: FileText, label: 'Assignments', path: '/student/assignments', key: 'assignments' },
          { icon: TrendingUp, label: 'Grades', path: '/student/grades', key: 'grades' },
          { icon: Mail, label: 'Messages', path: '/student/messages', key: 'messages' },
          { icon: Megaphone, label: 'Announcements', path: '/student/announcements', key: 'announcements' },
        ];
      case 'teacher':
        return [
          { icon: Home, label: 'Dashboard', path: '/teacher', key: 'dashboard' },
          { icon: Users, label: 'My Classes', path: '/teacher/classes', key: 'classes' },
          { icon: CalendarCheck, label: 'Mark Attendance', path: '/teacher/attendance', key: 'attendance' },
          { icon: Plus, label: 'Create Assignment', path: '/teacher/assignments', key: 'assignments' },
          { icon: TrendingUp, label: 'Grade Book', path: '/teacher/grades', key: 'grades' },
          { icon: Mail, label: 'Send Messages', path: '/teacher/messages', key: 'messages' },
          { icon: BarChart3, label: 'Analytics', path: '/teacher/analytics', key: 'analytics' },
        ];
      case 'admin':
        return [
          { icon: Home, label: 'Dashboard', path: '/admin', key: 'dashboard' },
          { icon: UserCog, label: 'User Management', path: '/admin/users', key: 'users' },
          { icon: BarChart3, label: 'System Reports', path: '/admin/reports', key: 'reports' },
          { icon: DollarSign, label: 'Fee Management', path: '/admin/fees', key: 'fees' },
          { icon: Megaphone, label: 'Announcements', path: '/admin/announcements', key: 'announcements' },
          { icon: Bot, label: 'AI Insights', path: '/admin/ai-insights', key: 'ai-insights' },
          { icon: Settings, label: 'Settings', path: '/admin/settings', key: 'settings' },
        ];
      default:
        return [];
    }
  };

  const navigationItems = getNavigationItems();
  const quickActionText = {
    student: 'Submit Assignment',
    teacher: 'Mark Attendance',
    admin: 'Send Announcement'
  }[user?.role || 'student'];

  return (
    <>
      {/* Sidebar Overlay for Mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
          data-testid="sidebar-overlay"
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out pt-16 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 lg:static lg:inset-0`}
        data-testid="sidebar"
      >
        <div className="flex flex-col h-full">
          {/* User Status */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                {user?.profileImageUrl ? (
                  <img 
                    src={user.profileImageUrl} 
                    alt="Profile" 
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span className="text-gray-600 font-medium text-lg">
                    {user?.firstName?.[0] || user?.email?.[0] || 'U'}
                  </span>
                )}
              </div>
              <div>
                <p className="font-semibold text-gray-900" data-testid="text-sidebar-user-name">
                  {user?.firstName && user?.lastName 
                    ? `${user.firstName} ${user.lastName}` 
                    : user?.email || 'User'
                  }
                </p>
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="text-sm text-gray-600">Active</span>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {navigationItems.map((item) => {
              const isActive = location === item.path || 
                (item.path !== '/' && location.startsWith(item.path));
              
              return (
                <Button
                  key={item.key}
                  variant={isActive ? "default" : "ghost"}
                  className={`w-full justify-start space-x-3 ${
                    isActive 
                      ? 'bg-primary text-white hover:bg-primary/90' 
                      : 'hover:bg-gray-100'
                  }`}
                  onClick={() => {
                    window.location.href = item.path;
                    if (window.innerWidth < 1024) {
                      setIsOpen(false);
                    }
                  }}
                  data-testid={`nav-${item.key}`}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Button>
              );
            })}
          </nav>

          {/* Quick Actions */}
          <div className="p-4 border-t border-gray-200">
            <Button 
              className="w-full"
              data-testid="button-quick-action"
            >
              <Plus className="h-4 w-4 mr-2" />
              {quickActionText}
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}
