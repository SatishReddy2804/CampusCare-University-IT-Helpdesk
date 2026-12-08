import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Role } from './types';
import { AppShell } from './components/layout/AppShell';

import { LoginPage } from './pages/LoginPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { ProfilePage } from './pages/ProfilePage';
import { AppearanceSettingsPage } from './pages/AppearanceSettingsPage';

import { SupportHomePage } from './pages/portal/SupportHomePage';
import { ReportIssuePage } from './pages/portal/ReportIssuePage';
import { MyRequestsPage } from './pages/portal/MyRequestsPage';
import { RequestDetailPage } from './pages/portal/RequestDetailPage';
import { CampusPulsePage } from './pages/portal/CampusPulsePage';
import { KnowledgeBasePage } from './pages/portal/KnowledgeBasePage';
import { KnowledgeArticlePage } from './pages/portal/KnowledgeArticlePage';
import { ServiceCatalogPage } from './pages/portal/ServiceCatalogPage';
import { FeedbackPage } from './pages/portal/FeedbackPage';

import { AgentDashboardPage } from './pages/agent/AgentDashboardPage';
import { AgentIncidentsPage } from './pages/agent/AgentIncidentsPage';
import { DuplicateTicketsPage } from './pages/agent/DuplicateTicketsPage';
import { ProblemManagementPage } from './pages/agent/ProblemManagementPage';
import { SlaRiskCenterPage } from './pages/agent/SlaRiskCenterPage';

import { ManagementDashboardPage } from './pages/management/ManagementDashboardPage';
import { AdminSettingsPage } from './pages/management/AdminSettingsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cc-bg text-cc-muted text-sm">
        Loading CampusCare...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireRole({ roles, children }: { roles: Role[]; children: React.ReactNode }) {
  const { hasRole } = useAuth();
  if (!hasRole(...roles)) return <UnauthorizedPage />;
  return <>{children}</>;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<LoginPage />} />

                <Route
                  element={
                    <RequireAuth>
                      <AppShell />
                    </RequireAuth>
                  }
                >
                  {/* Student / Faculty Self-Service Portal */}
                  <Route path="/" element={<SupportHomePage />} />
                  <Route path="/report" element={<ReportIssuePage />} />
                  <Route path="/requests" element={<MyRequestsPage />} />
                  <Route path="/requests/:id" element={<RequestDetailPage />} />
                  <Route path="/campus-pulse" element={<CampusPulsePage />} />
                  <Route path="/knowledge" element={<KnowledgeBasePage />} />
                  <Route path="/knowledge/:id" element={<KnowledgeArticlePage />} />
                  <Route path="/catalog" element={<ServiceCatalogPage />} />
                  <Route path="/feedback" element={<FeedbackPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/settings/appearance" element={<AppearanceSettingsPage />} />

                  {/* IT Agent Workspace */}
                  <Route
                    path="/agent"
                    element={
                      <RequireRole roles={['AGENT', 'MANAGER', 'ADMIN']}>
                        <AgentDashboardPage />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/agent/incidents"
                    element={
                      <RequireRole roles={['AGENT', 'MANAGER', 'ADMIN']}>
                        <AgentIncidentsPage />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/agent/my-incidents"
                    element={
                      <RequireRole roles={['AGENT', 'MANAGER', 'ADMIN']}>
                        <AgentIncidentsPage onlyMine />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/agent/incidents/:id"
                    element={
                      <RequireRole roles={['AGENT', 'MANAGER', 'ADMIN']}>
                        <RequestDetailPage />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/agent/duplicates"
                    element={
                      <RequireRole roles={['AGENT', 'MANAGER', 'ADMIN']}>
                        <DuplicateTicketsPage />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/agent/problems"
                    element={
                      <RequireRole roles={['AGENT', 'MANAGER', 'ADMIN']}>
                        <ProblemManagementPage />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/agent/sla-risk"
                    element={
                      <RequireRole roles={['AGENT', 'MANAGER', 'ADMIN']}>
                        <SlaRiskCenterPage />
                      </RequireRole>
                    }
                  />

                  {/* Management & Admin */}
                  <Route
                    path="/management"
                    element={
                      <RequireRole roles={['MANAGER', 'ADMIN']}>
                        <ManagementDashboardPage />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <RequireRole roles={['ADMIN']}>
                        <AdminSettingsPage />
                      </RequireRole>
                    }
                  />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
