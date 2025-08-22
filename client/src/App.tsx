import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import StudentDashboard from "@/pages/StudentDashboard";
import TeacherDashboard from "@/pages/TeacherDashboard";
import AdminDashboard from "@/pages/AdminDashboard";
import SuperAdminDashboard from "@/pages/SuperAdminDashboard";
import AccountsDashboard from "@/pages/AccountsDashboard";
import FinancialDashboard from "@/pages/FinancialDashboard";
import FeeHeadManagement from "@/pages/FeeHeadManagement";
import FlexiblePaymentManager from "@/pages/FlexiblePaymentManager";
import ParentFeeView from "@/pages/ParentFeeView";
import ExamManagement from "@/pages/ExamManagement";
import ParentPortal from "@/pages/ParentPortal";
import RoleDemo from "@/pages/RoleDemo";
import RoleSelector from "@/pages/RoleSelector";
import ProtectedRoute from "@/components/ProtectedRoute";
import UserDemo from "@/pages/UserDemo";
import AuthDemo from "@/pages/AuthDemo";


function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/demo" component={UserDemo} />
          <Route path="/auth-demo" component={AuthDemo} />
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          
          {/* Individual Dashboard Routes with Hierarchical Access */}
          <Route path="/student-dashboard">
            <ProtectedRoute allowedRoles={["student", "teacher", "admin", "super_admin"]}>
              <StudentDashboard />
            </ProtectedRoute>
          </Route>
          <Route path="/teacher-dashboard">
            <ProtectedRoute allowedRoles={["teacher", "admin", "super_admin"]}>
              <TeacherDashboard />
            </ProtectedRoute>
          </Route>
          <Route path="/admin-dashboard">
            <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          </Route>
          <Route path="/super-admin-dashboard">
            <ProtectedRoute allowedRoles={["super_admin"]}>
              <SuperAdminDashboard />
            </ProtectedRoute>
          </Route>
          <Route path="/financial-dashboard">
            <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
              <FinancialDashboard />
            </ProtectedRoute>
          </Route>
          <Route path="/fee-head-management">
            <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
              <FeeHeadManagement />
            </ProtectedRoute>
          </Route>
          <Route path="/flexible-payment-manager">
            <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
              <FlexiblePaymentManager />
            </ProtectedRoute>
          </Route>
          <Route path="/accounts-dashboard">
            <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
              <FinancialDashboard />
            </ProtectedRoute>
          </Route>
          <Route path="/fee-management">
            <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
              <FinancialDashboard />
            </ProtectedRoute>
          </Route>
          <Route path="/overdue-payment-management">
            <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
              <FinancialDashboard />
            </ProtectedRoute>
          </Route>
          <Route path="/admin/role-management">
            <ProtectedRoute allowedRoles={["super_admin"]}>
              <RoleSelector />
            </ProtectedRoute>
          </Route>
          <Route path="/exam-management">
            <ProtectedRoute allowedRoles={["teacher", "admin", "super_admin"]}>
              <ExamManagement />
            </ProtectedRoute>
          </Route>
          <Route path="/parent-portal">
            <ParentPortal />
          </Route>
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
