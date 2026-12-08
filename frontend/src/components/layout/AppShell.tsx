import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  PlusCircle,
  Ticket,
  Activity,
  BookOpen,
  ShoppingBag,
  MessageSquareHeart,
  LayoutDashboard,
  Layers,
  UserCheck,
  Copy,
  Bug,
  ShieldAlert,
  BarChart3,
  Settings,
  Bell,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  LogOut,
  User as UserIcon,
  SlidersHorizontal,
  CheckCheck,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { NotificationItem, Role } from '../../types';
import { BrandLogo } from '../ui/BrandLogo';
import { ThemeSelector } from '../ui/ThemeSelector';

interface NavItem {
  to: string;
  label: string;
  Icon: React.ElementType;
  roles?: Role[];
}

const PORTAL_NAV: NavItem[] = [
  { to: '/', label: 'Support Home', Icon: Home },
  { to: '/report', label: 'Report an Issue', Icon: PlusCircle },
  { to: '/requests', label: 'My Requests', Icon: Ticket },
  { to: '/campus-pulse', label: 'CampusPulse', Icon: Activity },
  { to: '/knowledge', label: 'Knowledge Base', Icon: BookOpen },
  { to: '/catalog', label: 'Service Catalog', Icon: ShoppingBag },
  { to: '/feedback', label: 'Feedback', Icon: MessageSquareHeart },
];

const AGENT_NAV: NavItem[] = [
  { to: '/agent', label: 'Agent Overview', Icon: LayoutDashboard, roles: ['AGENT', 'MANAGER', 'ADMIN'] },
  { to: '/agent/incidents', label: 'All Incidents', Icon: Layers, roles: ['AGENT', 'MANAGER', 'ADMIN'] },
  { to: '/agent/my-incidents', label: 'My Incidents', Icon: UserCheck, roles: ['AGENT', 'MANAGER', 'ADMIN'] },
  { to: '/agent/duplicates', label: 'Duplicate Tickets', Icon: Copy, roles: ['AGENT', 'MANAGER', 'ADMIN'] },
  { to: '/agent/problems', label: 'Problem Management', Icon: Bug, roles: ['AGENT', 'MANAGER', 'ADMIN'] },
  { to: '/agent/sla-risk', label: 'SLA Risk Center', Icon: ShieldAlert, roles: ['AGENT', 'MANAGER', 'ADMIN'] },
];

const MANAGER_NAV: NavItem[] = [
  { to: '/management', label: 'Management Analytics', Icon: BarChart3, roles: ['MANAGER', 'ADMIN'] },
  { to: '/admin', label: 'Administration', Icon: Settings, roles: ['ADMIN'] },
];

export function AppShell() {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const { data: notifData } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await api.get<{ notifications: NotificationItem[]; unreadCount: number }>('/notifications');
      return res.data;
    },
    refetchInterval: 60000,
    enabled: !!user,
  });

  const markReadMut = useMutation({
    mutationFn: (id: string) => api.patch(`/notifications/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAllReadMut = useMutation({
    mutationFn: () => api.post('/notifications/read-all'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const renderSection = (title: string, items: NavItem[]) => {
    const visible = items.filter((item) => !item.roles || hasRole(...item.roles));
    if (visible.length === 0) return null;

    return (
      <div className="space-y-1">
        {!collapsed && (
          <p className="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-cc-muted">
            {title}
          </p>
        )}
        {visible.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/' || to === '/agent' || to === '/management' || to === '/admin'}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-cc-primary-soft text-cc-primary shadow-sm'
                  : 'text-cc-muted hover:text-cc-text hover:bg-cc-bg-secondary'
              } ${collapsed ? 'justify-center px-2' : ''}`
            }
          >
            <Icon className="w-[18px] h-[18px] shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </div>
    );
  };

  const unreadCount = notifData?.unreadCount ?? 0;

  return (
    <div className="min-h-screen flex bg-cc-bg text-cc-text">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r border-cc-border bg-cc-surface transition-all duration-200 shrink-0 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-cc-border">
          <Link to="/" className="min-w-0">
            <BrandLogo collapsed={collapsed} />
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-cc-muted hover:text-cc-text hover:bg-cc-bg-secondary transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-2" aria-label="Primary navigation">
          {renderSection('Self-Service Portal', PORTAL_NAV)}
          {renderSection('IT Agent Workspace', AGENT_NAV)}
          {renderSection('Management & Admin', MANAGER_NAV)}
        </nav>

        <div className="p-3 border-t border-cc-border">
          <Link
            to="/settings/appearance"
            title={collapsed ? 'Appearance Settings' : undefined}
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-cc-muted hover:text-cc-text hover:bg-cc-bg-secondary transition-colors ${
              collapsed ? 'justify-center px-2' : ''
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Appearance</span>}
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-cc-surface border-r border-cc-border flex flex-col h-full z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-cc-border">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-lg text-cc-muted hover:text-cc-text"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
              {renderSection('Self-Service Portal', PORTAL_NAV)}
              {renderSection('IT Agent Workspace', AGENT_NAV)}
              {renderSection('Management & Admin', MANAGER_NAV)}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-cc-border bg-cc-surface/90 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-cc-border text-cc-text hover:bg-cc-bg-secondary"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <BrandLogo collapsed />
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-cc-muted">
              <span className="font-medium text-cc-text">Aditya University</span>
              <span>/</span>
              <span className="capitalize">
                {location.pathname === '/'
                  ? 'Support Home'
                  : location.pathname.replace(/^\//, '').split('/')[0].replace(/-/g, ' ')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeSelector />

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative p-2 rounded-lg border border-cc-border bg-cc-surface hover:bg-cc-bg-secondary text-cc-text transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="cc-dialog-enter absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-cc-border bg-cc-elevated shadow-elevated z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-cc-border flex items-center justify-between">
                    <span className="text-sm font-semibold">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markAllReadMut.mutate()}
                        className="inline-flex items-center gap-1 text-xs font-medium text-cc-primary hover:underline"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-cc-border">
                    {!notifData?.notifications?.length ? (
                      <p className="p-6 text-center text-xs text-cc-muted">You are all caught up.</p>
                    ) : (
                      notifData.notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            if (!n.read) markReadMut.mutate(n.id);
                            setNotifOpen(false);
                            if (n.linkUrl) navigate(n.linkUrl);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-cc-bg-secondary transition-colors flex items-start gap-3 ${
                            !n.read ? 'bg-cc-primary-soft/40' : ''
                          }`}
                        >
                          <span
                            className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                              !n.read ? 'bg-cc-primary' : 'bg-transparent'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-cc-text">{n.title}</p>
                            <p className="text-xs text-cc-muted mt-0.5 line-clamp-2">{n.message}</p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg border border-cc-border bg-cc-surface hover:bg-cc-bg-secondary transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-cc-primary text-white text-xs font-bold flex items-center justify-center">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="hidden md:block text-left leading-tight">
                  <p className="text-xs font-semibold text-cc-text truncate max-w-[120px]">{user?.name}</p>
                  <p className="text-[10px] text-cc-muted uppercase tracking-wide">{user?.role}</p>
                </div>
              </button>

              {profileOpen && (
                <div className="cc-dialog-enter absolute right-0 mt-2 w-56 rounded-xl border border-cc-border bg-cc-elevated shadow-elevated p-1.5 z-50">
                  <div className="px-3 py-2 border-b border-cc-border mb-1">
                    <p className="text-xs font-semibold text-cc-text truncate">{user?.name}</p>
                    <p className="text-[11px] text-cc-muted truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-cc-text hover:bg-cc-bg-secondary"
                  >
                    <UserIcon className="w-4 h-4 text-cc-muted" />
                    Profile &amp; Account
                  </Link>
                  <Link
                    to="/settings/appearance"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-cc-text hover:bg-cc-bg-secondary"
                  >
                    <SlidersHorizontal className="w-4 h-4 text-cc-muted" />
                    Appearance Settings
                  </Link>
                  <div className="my-1 border-t border-cc-border" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <div key={location.pathname} className="cc-page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
