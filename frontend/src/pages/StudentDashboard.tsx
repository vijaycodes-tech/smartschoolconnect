import React, { useEffect, useState } from 'react';
import { useQuery } from 'react-query';
import { useTranslation } from 'react-i18next';
import { studentAPI, attendanceAPI, assignmentAPI, notificationAPI } from '../services/api';
import { useAppSelector } from '../hooks/redux';
import DashboardLayout from '../components/DashboardLayout';
import StatsCard from '../components/StatsCard';
import AttendanceChart from '../components/AttendanceChart';
import AssignmentList from '../components/AssignmentList';
import AnnouncementList from '../components/AnnouncementList';

const StudentDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAppSelector((state) => state.auth);
  
  // Student profile data
  const { data: studentProfile, isLoading: profileLoading } = useQuery(
    'studentProfile',
    studentAPI.getStudentProfile
  );

  // Student dashboard data
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery(
    'studentDashboard',
    () => studentAPI.getStudentDashboard(),
    {
      refetchInterval: 30000, // Refresh every 30 seconds
    }
  );

  // Attendance data
  const { data: attendanceData, isLoading: attendanceLoading } = useQuery(
    'studentAttendance',
    () => attendanceAPI.getAttendanceByStudent(user?.id, 
      new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Last 30 days
      new Date().toISOString().split('T')[0]
    )
  );

  // Assignments data
  const { data: assignments, isLoading: assignmentsLoading } = useQuery(
    'studentAssignments',
    assignmentAPI.getStudentAssignments
  );

  // Notifications data
  const { data: notifications, isLoading: notificationsLoading } = useQuery(
    'notifications',
    notificationAPI.getUnreadNotifications
  );

  // Announcements data
  const { data: announcements, isLoading: announcementsLoading } = useQuery(
    'announcements',
    notificationAPI.getAnnouncements
  );

  const stats = [
    {
      title: t('student.dashboard.totalClasses'),
      value: attendanceData?.totalClasses || 0,
      icon: '📚',
      color: 'bg-blue-500',
      change: '+5%',
      changeType: 'positive' as const,
    },
    {
      title: t('student.dashboard.attendanceRate'),
      value: `${attendanceData?.attendancePercentage || 0}%`,
      icon: '✅',
      color: 'bg-green-500',
      change: '+2%',
      changeType: 'positive' as const,
    },
    {
      title: t('student.dashboard.pendingAssignments'),
      value: assignments?.filter(a => !a.submitted).length || 0,
      icon: '📝',
      color: 'bg-orange-500',
      change: '-3',
      changeType: 'positive' as const,
    },
    {
      title: t('student.dashboard.averageGrade'),
      value: dashboardData?.averageGrade || 'N/A',
      icon: '🎯',
      color: 'bg-purple-500',
      change: '+0.2',
      changeType: 'positive' as const,
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {t('student.dashboard.title')}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {t('student.dashboard.welcome', { name: user?.firstName })}
            </p>
          </div>
          
          {/* Profile Info */}
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {studentProfile?.studentId}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {studentProfile?.class?.name}
              </p>
            </div>
            <div className="h-12 w-12 rounded-full bg-blue-500 flex items-center justify-center">
              <span className="text-white font-semibold text-lg">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </span>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <StatsCard key={index} {...stat} />
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Attendance & Performance */}
          <div className="lg:col-span-2 space-y-8">
            {/* Attendance Chart */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {t('student.dashboard.attendanceOverview')}
                </h3>
                <select className="text-sm border rounded-lg px-3 py-1 dark:bg-gray-700 dark:border-gray-600">
                  <option>{t('common.last30Days')}</option>
                  <option>{t('common.thisMonth')}</option>
                  <option>{t('common.thisWeek')}</option>
                </select>
              </div>
              <AttendanceChart data={attendanceData?.dailyAttendance || []} />
            </div>

            {/* Recent Assignments */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {t('student.dashboard.recentAssignments')}
                </h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  {t('common.viewAll')}
                </button>
              </div>
              <AssignmentList 
                assignments={assignments?.slice(0, 5) || []} 
                loading={assignmentsLoading}
                type="student"
              />
            </div>
          </div>

          {/* Right Column - Notifications & Quick Actions */}
          <div className="space-y-8">
            {/* Quick Actions */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {t('student.dashboard.quickActions')}
              </h3>
              <div className="space-y-3">
                <button className="w-full flex items-center space-x-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
                  <span className="text-blue-600">📚</span>
                  <span className="text-blue-600 font-medium">{t('student.actions.viewSchedule')}</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors">
                  <span className="text-green-600">📝</span>
                  <span className="text-green-600 font-medium">{t('student.actions.submitAssignment')}</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors">
                  <span className="text-purple-600">📊</span>
                  <span className="text-purple-600 font-medium">{t('student.actions.viewGrades')}</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 rounded-lg bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors">
                  <span className="text-orange-600">💬</span>
                  <span className="text-orange-600 font-medium">{t('student.actions.contactTeacher')}</span>
                </button>
              </div>
            </div>

            {/* Announcements */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {t('student.dashboard.announcements')}
                </h3>
                <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full dark:bg-red-900/20 dark:text-red-400">
                  {notifications?.length || 0} {t('common.new')}
                </span>
              </div>
              <AnnouncementList 
                announcements={announcements?.slice(0, 3) || []} 
                loading={announcementsLoading}
                compact
              />
            </div>

            {/* Calendar Widget */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {t('student.dashboard.upcomingEvents')}
              </h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-2 rounded-lg bg-gray-50 dark:bg-gray-700">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                    <span className="text-blue-600 text-sm font-semibold">15</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Math Exam</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Tomorrow, 10:00 AM</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-2 rounded-lg bg-gray-50 dark:bg-gray-700">
                  <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900 flex items-center justify-center">
                    <span className="text-green-600 text-sm font-semibold">18</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Science Fair</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Friday, All Day</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-2 rounded-lg bg-gray-50 dark:bg-gray-700">
                  <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
                    <span className="text-purple-600 text-sm font-semibold">20</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Parent Meeting</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Sunday, 2:00 PM</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;