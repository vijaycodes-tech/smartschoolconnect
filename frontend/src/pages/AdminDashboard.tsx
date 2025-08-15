import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { userAPI, dashboardAPI, classAPI, notificationAPI } from '../services/api';
import { useAppSelector } from '../hooks/redux';
import DashboardLayout from '../components/DashboardLayout';
import StatsCard from '../components/StatsCard';
import UserManagementTable from '../components/UserManagementTable';
import SystemOverviewChart from '../components/SystemOverviewChart';
import CreateAnnouncementModal from '../components/CreateAnnouncementModal';
import RecentActivitiesList from '../components/RecentActivitiesList';

const AdminDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAppSelector((state) => state.auth);
  const queryClient = useQueryClient();
  const [showCreateAnnouncement, setShowCreateAnnouncement] = useState(false);
  const [selectedTimeRange, setSelectedTimeRange] = useState('30d');
  
  // Admin dashboard data
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery(
    ['adminDashboard', selectedTimeRange],
    () => dashboardAPI.getAdminDashboard(selectedTimeRange),
    {
      refetchInterval: 60000, // Refresh every minute
    }
  );

  // User statistics
  const { data: userStats, isLoading: userStatsLoading } = useQuery(
    'userStats',
    userAPI.getUserStats
  );

  // All users for management
  const { data: users, isLoading: usersLoading } = useQuery(
    'allUsers',
    userAPI.getAllUsers
  );

  // System overview data
  const { data: systemData, isLoading: systemLoading } = useQuery(
    'systemOverview',
    dashboardAPI.getSystemOverview
  );

  // Recent activities
  const { data: recentActivities, isLoading: activitiesLoading } = useQuery(
    'recentActivities',
    dashboardAPI.getRecentActivities
  );

  // Update user role mutation
  const updateUserRoleMutation = useMutation(
    ({ userId, role }: { userId: number; role: string }) => 
      userAPI.updateUserRole(userId, role),
    {
      onSuccess: () => {
        toast.success(t('admin.users.roleUpdated'));
        queryClient.invalidateQueries('allUsers');
        queryClient.invalidateQueries('userStats');
      },
      onError: () => {
        toast.error(t('admin.users.roleUpdateFailed'));
      },
    }
  );

  // Toggle user status mutation
  const toggleUserStatusMutation = useMutation(
    (userId: number) => userAPI.toggleUserStatus(userId),
    {
      onSuccess: () => {
        toast.success(t('admin.users.statusUpdated'));
        queryClient.invalidateQueries('allUsers');
        queryClient.invalidateQueries('userStats');
      },
      onError: () => {
        toast.error(t('admin.users.statusUpdateFailed'));
      },
    }
  );

  const stats = [
    {
      title: t('admin.dashboard.totalUsers'),
      value: userStats?.totalUsers || 0,
      icon: '👥',
      color: 'bg-blue-500',
      change: `+${dashboardData?.newUsersThisMonth || 0}`,
      changeType: 'positive' as const,
    },
    {
      title: t('admin.dashboard.totalStudents'),
      value: userStats?.students || 0,
      icon: '🎓',
      color: 'bg-green-500',
      change: `+${dashboardData?.newStudentsThisMonth || 0}`,
      changeType: 'positive' as const,
    },
    {
      title: t('admin.dashboard.totalTeachers'),
      value: userStats?.teachers || 0,
      icon: '👨‍🏫',
      color: 'bg-purple-500',
      change: `+${dashboardData?.newTeachersThisMonth || 0}`,
      changeType: 'positive' as const,
    },
    {
      title: t('admin.dashboard.systemHealth'),
      value: `${systemData?.healthScore || 100}%`,
      icon: '⚡',
      color: 'bg-orange-500',
      change: '+2%',
      changeType: 'positive' as const,
    },
  ];

  const handleUserRoleUpdate = (userId: number, newRole: string) => {
    updateUserRoleMutation.mutate({ userId, role: newRole });
  };

  const handleUserStatusToggle = (userId: number) => {
    toggleUserStatusMutation.mutate(userId);
  };

  const handleCreateAnnouncement = () => {
    setShowCreateAnnouncement(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {t('admin.dashboard.title')}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {t('admin.dashboard.welcome', { name: user?.firstName })}
            </p>
          </div>
          
          {/* Quick Actions */}
          <div className="flex space-x-3">
            <button
              onClick={handleCreateAnnouncement}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              {t('admin.actions.createAnnouncement')}
            </button>
            <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors">
              {t('admin.actions.manageUsers')}
            </button>
            <button className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-colors">
              {t('admin.actions.systemSettings')}
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <StatsCard key={index} {...stat} />
          ))}
        </div>

        {/* Time Range Selector */}
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            {t('admin.dashboard.systemOverview')}
          </h2>
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="text-sm border rounded-lg px-3 py-2 dark:bg-gray-700 dark:border-gray-600"
          >
            <option value="7d">{t('common.last7Days')}</option>
            <option value="30d">{t('common.last30Days')}</option>
            <option value="90d">{t('common.last90Days')}</option>
            <option value="1y">{t('common.lastYear')}</option>
          </select>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - System Overview & Analytics */}
          <div className="lg:col-span-2 space-y-8">
            {/* System Performance Chart */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {t('admin.dashboard.performanceMetrics')}
                </h3>
                <div className="flex space-x-2">
                  <button className="px-3 py-1 text-xs bg-blue-100 text-blue-600 rounded-full">
                    {t('admin.metrics.users')}
                  </button>
                  <button className="px-3 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                    {t('admin.metrics.attendance')}
                  </button>
                  <button className="px-3 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                    {t('admin.metrics.assignments')}
                  </button>
                </div>
              </div>
              <SystemOverviewChart data={dashboardData?.performanceData || []} />
            </div>

            {/* User Management Table */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {t('admin.dashboard.userManagement')}
                </h3>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder={t('admin.users.searchPlaceholder')}
                    className="px-3 py-2 text-sm border rounded-lg dark:bg-gray-700 dark:border-gray-600"
                  />
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
                    {t('admin.users.addNew')}
                  </button>
                </div>
              </div>
              <UserManagementTable
                users={users?.slice(0, 10) || []}
                loading={usersLoading}
                onRoleUpdate={handleUserRoleUpdate}
                onStatusToggle={handleUserStatusToggle}
              />
            </div>
          </div>

          {/* Right Column - Quick Stats & Activities */}
          <div className="space-y-8">
            {/* System Health */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {t('admin.dashboard.systemHealth')}
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">{t('admin.health.database')}</span>
                  </div>
                  <span className="text-sm font-medium text-green-600">Online</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">{t('admin.health.apiServices')}</span>
                  </div>
                  <span className="text-sm font-medium text-green-600">Healthy</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">{t('admin.health.notifications')}</span>
                  </div>
                  <span className="text-sm font-medium text-yellow-600">Warning</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">{t('admin.health.storage')}</span>
                  </div>
                  <span className="text-sm font-medium text-green-600">75% Used</span>
                </div>
              </div>
            </div>

            {/* Quick Statistics */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {t('admin.dashboard.quickStats')}
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">{t('admin.stats.activeClasses')}</span>
                  <span className="font-semibold text-blue-600">{dashboardData?.activeClasses || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">{t('admin.stats.todayAttendance')}</span>
                  <span className="font-semibold text-green-600">{dashboardData?.todayAttendanceRate || 0}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">{t('admin.stats.pendingSubmissions')}</span>
                  <span className="font-semibold text-orange-600">{dashboardData?.pendingSubmissions || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">{t('admin.stats.systemUptime')}</span>
                  <span className="font-semibold text-purple-600">99.8%</span>
                </div>
              </div>
            </div>

            {/* Recent Activities */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {t('admin.dashboard.recentActivities')}
                </h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  {t('common.viewAll')}
                </button>
              </div>
              <RecentActivitiesList 
                activities={recentActivities?.slice(0, 5) || []} 
                loading={activitiesLoading}
              />
            </div>

            {/* Quick Actions */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {t('admin.dashboard.quickActions')}
              </h3>
              <div className="space-y-3">
                <button className="w-full flex items-center space-x-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
                  <span className="text-blue-600">👥</span>
                  <span className="text-blue-600 font-medium">{t('admin.actions.manageUsers')}</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors">
                  <span className="text-green-600">🏫</span>
                  <span className="text-green-600 font-medium">{t('admin.actions.manageClasses')}</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors">
                  <span className="text-purple-600">📊</span>
                  <span className="text-purple-600 font-medium">{t('admin.actions.viewReports')}</span>
                </button>
                <button 
                  onClick={handleCreateAnnouncement}
                  className="w-full flex items-center space-x-3 p-3 rounded-lg bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors"
                >
                  <span className="text-orange-600">📢</span>
                  <span className="text-orange-600 font-medium">{t('admin.actions.createAnnouncement')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Announcement Modal */}
      {showCreateAnnouncement && (
        <CreateAnnouncementModal
          isOpen={showCreateAnnouncement}
          onClose={() => setShowCreateAnnouncement(false)}
        />
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;