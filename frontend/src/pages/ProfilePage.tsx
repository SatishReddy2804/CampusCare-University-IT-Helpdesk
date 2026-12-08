import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Building2, Shield, SlidersHorizontal } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile &amp; Account</h1>
        <p className="text-sm text-cc-muted mt-1">Manage your university identity and workspace preferences.</p>
      </div>

      <div className="rounded-2xl border border-cc-border bg-cc-surface p-6 shadow-card space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-cc-primary text-white text-2xl font-bold flex items-center justify-center">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold">{user.name}</h2>
            <p className="text-sm text-cc-muted">{user.title || 'University Member'}</p>
            <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cc-primary-soft text-cc-primary">
              {user.role}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-cc-border text-sm">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-cc-bg">
            <Mail className="w-4 h-4 text-cc-muted" />
            <div>
              <p className="text-[11px] text-cc-muted uppercase">Email</p>
              <p className="font-medium">{user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-cc-bg">
            <Building2 className="w-4 h-4 text-cc-muted" />
            <div>
              <p className="text-[11px] text-cc-muted uppercase">Department</p>
              <p className="font-medium">{user.department || 'Aditya University'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-cc-bg">
            <Shield className="w-4 h-4 text-cc-muted" />
            <div>
              <p className="text-[11px] text-cc-muted uppercase">Access Role</p>
              <p className="font-medium">{user.role}</p>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <Link
            to="/settings/appearance"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white text-sm font-semibold transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Customize Appearance &amp; Theme
          </Link>
        </div>
      </div>
    </div>
  );
}
