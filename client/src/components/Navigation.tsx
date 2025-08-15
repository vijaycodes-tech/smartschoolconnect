import { useState } from "react";
import { Button } from "@/components/ui/button";
import { GraduationCap, Bell, Menu, LogOut } from "lucide-react";
import LanguageSwitcher from "./LanguageSwitcher";
import { useAuth } from "@/hooks/useAuth";
import type { ExtendedUser } from "@/types/auth";

export default function Navigation() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
    // Dispatch custom event for sidebar toggle
    window.dispatchEvent(new CustomEvent('toggle-sidebar', { detail: { open: !sidebarOpen } }));
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 fixed top-0 left-0 right-0 z-50">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden p-2"
              onClick={toggleSidebar}
              data-testid="button-sidebar-toggle"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex items-center ml-4 lg:ml-0">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <h1 className="ml-3 text-xl font-bold text-gray-900">SmartSchool Connect</h1>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <LanguageSwitcher />

            <Button variant="ghost" size="sm" className="relative p-2" data-testid="button-notifications">
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                3
              </span>
            </Button>

            <div className="flex items-center space-x-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-gray-900" data-testid="text-user-name">
                  {user?.firstName || user?.email || 'User'}
                </p>
                <p className="text-xs text-gray-500 capitalize" data-testid="text-user-role">
                  {user?.role || 'Student'}
                </p>
              </div>
              <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                {user?.profileImageUrl ? (
                  <img 
                    src={user.profileImageUrl} 
                    alt="Profile" 
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span className="text-gray-600 font-medium">
                    {user?.firstName?.[0] || user?.email?.[0] || 'U'}
                  </span>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-gray-400 hover:text-gray-500"
                data-testid="button-logout"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
