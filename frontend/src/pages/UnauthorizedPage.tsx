import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export function UnauthorizedPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-14 h-14 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center mb-4">
        <ShieldAlert className="w-7 h-7" />
      </div>
      <h1 className="text-2xl font-bold">Access Restricted</h1>
      <p className="text-sm text-cc-muted max-w-md mt-2">
        Your current account role does not have permission to view this workspace. Contact a CampusCare administrator if
        you believe this is an error.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cc-primary text-white text-sm font-semibold hover:bg-cc-primary-hover transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Support Home
      </Link>
    </div>
  );
}
