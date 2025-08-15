import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { teacherAPI, attendanceAPI, assignmentAPI, classAPI, notificationAPI } from '../services/api';
import { useAppSelector } from '../hooks/redux';
import DashboardLayout from '../components/DashboardLayout';
import StatsCard from '../components/StatsCard';
import ClassAttendanceTable from '../components/ClassAttendanceTable';
import TeacherAssignmentList from '../components/TeacherAssignmentList';
import CreateAssignmentModal from '../components/CreateAssignmentModal';

const TeacherDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAppSelector((state) => state.auth);
  const queryClient = useQueryClient();
  const [selectedClass, setSelectedClass] = useState<any>(null);
  const [showCreateAssignment, setShowCreateAssignment] = useState(false);
  
  // Teacher profile data
  const { data: teacherProfile, isLoading: profileLoading } = useQuery(
    'teacherProfile',
    teacherAPI.getTeacherProfile
  );

  // Teacher dashboard data
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery(
    'teacherDashboard',
    () => teacherAPI.getTeacherDashboard(),
    {
      refetchInterval: 60000, // Refresh every minute
    }
  );

  // Teacher's classes
  const { data: classes, isLoading: classesLoading } = useQuery(
    'teacherClasses',
    classAPI.getTeacherClasses
  );

  // Teacher's assignments
  const { data: assignments, isLoading: assignmentsLoading } = useQuery(
    'teacherAssignments',
    () => assignmentAPI.getAssignmentsByTeacher(user?.id)
  );

  // Today's attendance (for selected class)
  const { data: todayAttendance, isLoading: attendanceLoading } = useQuery(
    ['classAttendance', selectedClass?.id],
    () => attendanceAPI.getAttendanceByClass(selectedClass?.id, new Date().toISOString().split('T')[0]),
    {
      enabled: !!selectedClass?.id,
    }
  );

  // Set default selected class
  useEffect(() => {
    if (classes && classes.length > 0 && !selectedClass) {
      setSelectedClass(classes[0]);
    }
  }, [classes, selectedClass]);

  // Mark attendance mutation
  const markAttendanceMutation = useMutation(
    attendanceAPI.bulkMarkAttendance,
    {
      onSuccess: () => {
        toast.success(t('teacher.attendance.markedSuccessfully'));
        queryClient.invalidateQueries(['classAttendance', selectedClass?.id]);
      },
      onError: () => {
        toast.error(t('teacher.attendance.markFailed'));
      },
    }
  );

  const stats = [
    {
      title: t('teacher.dashboard.totalStudents'),
      value: dashboardData?.totalStudents || 0,
      icon: '👥',
      color: 'bg-blue-500',
      change: '+12',
      changeType: 'positive' as const,
    },
    {
      title: t('teacher.dashboard.totalClasses'),
      value: classes?.length || 0,
      icon: '🏫',
      color: 'bg-green-500',
      change: '+1',
      changeType: 'positive' as const,
    },
    {
      title: t('teacher.dashboard.activeAssignments'),
      value: assignments?.filter(a => a.status === 'ACTIVE').length || 0,
      icon: '📝',
      color: 'bg-orange-500',
      change: '+3',
      changeType: 'positive' as const,
    },
    {
      title: t('teacher.dashboard.pendingGrading'),
      value: dashboardData?.pendingSubmissions || 0,
      icon: '⏰',
      color: 'bg-red-500',
      change: '-5',
      changeType: 'positive' as const,
    },
  ];

  const handleMarkAttendance = (attendanceData: any[]) => {
    markAttendanceMutation.mutate(attendanceData);
  };

  const handleCreateAssignment = () => {
    setShowCreateAssignment(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {t('teacher.dashboard.title')}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {t('teacher.dashboard.welcome', { name: user?.firstName })}
            </p>
          </div>
          
          {/* Quick Actions */}
          <div className="flex space-x-3">
            <button
              onClick={handleCreateAssignment}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              {t('teacher.actions.createAssignment')}
            </button>
            <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors">
              {t('teacher.actions.markAttendance')}
            </button>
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
          {/* Left Column - Attendance & Classes */}
          <div className="lg:col-span-2 space-y-8">
            {/* Class Selector & Today's Attendance */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {t('teacher.dashboard.todaysAttendance')}
                </h3>
                {classes && classes.length > 0 && (
                  <select
                    value={selectedClass?.id || ''}
                    onChange={(e) => setSelectedClass(classes.find(c => c.id === parseInt(e.target.value)))}
                    className="text-sm border rounded-lg px-3 py-2 dark:bg-gray-700 dark:border-gray-600"
                  >
                    {classes.map((cls: any) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} - {cls.subject}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              
              {selectedClass && (
                <ClassAttendanceTable
                  classData={selectedClass}
                  attendanceData={todayAttendance || []}
                  onMarkAttendance={handleMarkAttendance}
                  loading={attendanceLoading}
                />
              )}
            </div>

            {/* Assignments */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {t('teacher.dashboard.recentAssignments')}
                </h3>
                <button 
                  onClick={handleCreateAssignment}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  {t('teacher.actions.createNew')}
                </button>
              </div>
              <TeacherAssignmentList 
                assignments={assignments?.slice(0, 5) || []} 
                loading={assignmentsLoading}
              />
            </div>
          </div>

          {/* Right Column - Quick Stats & Actions */}
          <div className="space-y-8">
            {/* Subject Overview */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {t('teacher.dashboard.subjectOverview')}
              </h3>
              <div className="space-y-4">
                {teacherProfile?.subjects?.map((subject: string, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">📚</span>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{subject}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {classes?.filter((c: any) => c.subject === subject).length} {t('common.classes')}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Today's Schedule */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {t('teacher.dashboard.todaysSchedule')}
              </h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                  <div className="w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                    <span className="text-blue-600 text-sm font-semibold">9:00</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Mathematics - Class 10A</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Algebra Chapter 5</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                  <div className="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900 flex items-center justify-center">
                    <span className="text-green-600 text-sm font-semibold">11:00</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Physics - Class 11B</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Newton's Laws</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20">
                  <div className="w-12 h-12 rounded-lg bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
                    <span className="text-purple-600 text-sm font-semibold">2:00</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Chemistry - Class 12A</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Organic Compounds</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {t('teacher.dashboard.quickStats')}
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">{t('teacher.stats.averageAttendance')}</span>
                  <span className="font-semibold text-green-600">89.5%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">{t('teacher.stats.assignmentsGraded')}</span>
                  <span className="font-semibold text-blue-600">47/52</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">{t('teacher.stats.classAverage')}</span>
                  <span className="font-semibold text-purple-600">B+</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">{t('teacher.stats.parentContacts')}</span>
                  <span className="font-semibold text-orange-600">12</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Assignment Modal */}
      {showCreateAssignment && (
        <CreateAssignmentModal
          isOpen={showCreateAssignment}
          onClose={() => setShowCreateAssignment(false)}
          classes={classes || []}
        />
      )}
    </DashboardLayout>
  );
};

export default TeacherDashboard;