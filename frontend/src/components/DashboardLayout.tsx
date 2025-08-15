import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAppSelector, useAppDispatch } from '../hooks/redux';
import { logout } from '../store/slices/authSlice';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  const changeLanguage = (language: string) => {
    i18n.changeLanguage(language);
  };

  const navigationItems = [
    {
      name: t('navigation.dashboard'),
      href: '/dashboard',
      icon: '🏠',
      current: location.pathname === '/dashboard'
    },
    {
      name: t('navigation.profile'),
      href: '/profile',
      icon: '👤',
      current: location.pathname === '/profile'
    },
  ];

  // Role-specific navigation items
  if (user?.role === 'STUDENT') {
    navigationItems.push(
      {
        name: t('navigation.assignments'),
        href: '/student/assignments',
        icon: '📝',
        current: location.pathname.includes('/student/assignments')
      },
      {
        name: t('navigation.attendance'),
        href: '/student/attendance',
        icon: '📊',
        current: location.pathname.includes('/student/attendance')
      },
      {
        name: t('navigation.grades'),
        href: '/student/grades',
        icon: '🎯',
        current: location.pathname.includes('/student/grades')
      }
    );
  } else if (user?.role === 'TEACHER') {
    navigationItems.push(
      {
        name: t('navigation.classes'),
        href: '/teacher/classes',
        icon: '🏫',
        current: location.pathname.includes('/teacher/classes')
      },
      {
        name: t('navigation.assignments'),
        href: '/teacher/assignments',
        icon: '📝',
        current: location.pathname.includes('/teacher/assignments')
      },
      {
        name: t('navigation.attendance'),
        href: '/teacher/attendance',
        icon: '✅',
        current: location.pathname.includes('/teacher/attendance')
      },
      {
        name: t('navigation.gradebook'),
        href: '/teacher/gradebook',
        icon: '📚',
        current: location.pathname.includes('/teacher/gradebook')
      }
    );
  } else if (user?.role === 'ADMIN') {
    navigationItems.push(
      {
        name: t('navigation.users'),
        href: '/admin/users',
        icon: '👥',
        current: location.pathname.includes('/admin/users')
      },
      {
        name: t('navigation.classes'),
        href: '/admin/classes',
        icon: '🏫',
        current: location.pathname.includes('/admin/classes')
      },
      {
        name: t('navigation.reports'),
        href: '/admin/reports',
        icon: '📊',
        current: location.pathname.includes('/admin/reports')
      },
      {
        name: t('navigation.settings'),
        href: '/admin/settings',
        icon: '⚙️',
        current: location.pathname.includes('/admin/settings')
      }
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 lg:hidden bg-black bg-opacity-50"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-lg transform transition-transform lg:translate-x-0 lg:static lg:inset-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex items-center justify-center h-16 px-4 bg-blue-600 dark:bg-blue-700">
          <h1 className="text-xl font-bold text-white">SmartSchool</h1>
        </div>

        <nav className="mt-8">
          <div className="px-4 space-y-2">
            {navigationItems.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  item.current
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200'
                    : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            ))}
          </div>
        </nav>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top navigation */}
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              {/* Mobile menu button */}
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 rounded-md text-gray-500 hover:text-gray-600 hover:bg-gray-100 lg:hidden dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-gray-700"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              {/* Right side items */}
              <div className="flex items-center space-x-4">
                {/* Language selector */}
                <select
                  value={i18n.language}
                  onChange={(e) => changeLanguage(e.target.value)}
                  className="text-sm border rounded-lg px-2 py-1 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="en">English</option>
                  <option value="hi">हिंदी</option>
                  <option value="te">తెలుగు</option>
                </select>

                {/* Notifications */}
                <button className="p-2 text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300 relative">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19c0 2-2 2-2 2s-2 0-2-2 2-2 2-2 2 0 2 2z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v18" />
                  </svg>
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    3
                  </span>
                </button>

                {/* User menu */}
                <div className="relative group">
                  <button className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                    <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">
                        {user?.firstName?.[0]}{user?.lastName?.[0]}
                      </span>
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        {user?.firstName} {user?.lastName}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                        {user?.role?.toLowerCase()}
                      </p>
                    </div>
                  </button>

                  {/* Dropdown menu */}
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                    <div className="py-2">
                      <Link
                        to="/profile"
                        className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        {t('navigation.profile')}
                      </Link>
                      <Link
                        to="/settings"
                        className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        {t('navigation.settings')}
                      </Link>
                      <hr className="my-2 border-gray-200 dark:border-gray-600" />
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        {t('navigation.logout')}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;