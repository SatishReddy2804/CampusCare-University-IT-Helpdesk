import React from 'react';

export function BrandLogo({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-cc-primary text-white shadow-sm shrink-0">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 2L3 6.5V12C3 17.25 6.84 21.84 12 23C17.16 21.84 21 17.25 21 12V6.5L12 2Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 12.5L10.8 14.8L15.8 9.8"
            stroke="#22D3EE"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-tight">
          <span className="text-[15px] font-bold tracking-tight text-cc-text">
            Campus<span className="text-cc-primary">Care</span>
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-cc-muted">
            Aditya University
          </span>
        </div>
      )}
    </div>
  );
}
