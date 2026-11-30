import React from 'react';
import { Globe, Lock, RotateCw } from 'lucide-react';
import { WebPortalTab } from '../../types/diacare';

interface WebBrowserFrameProps {
  activePortal: WebPortalTab;
  onSelectPortal: (portal: WebPortalTab) => void;
  children: React.ReactNode;
}

const PORTAL_META: Record<WebPortalTab, { label: string; url: string }> = {
  'patient-web': { label: 'Patient Website', url: 'https://diacare.clinic/portal' },
  admin: { label: 'Clinic Admin Portal', url: 'https://diacare.clinic/admin/queue' },
  doctor: { label: 'Doctor Portal', url: 'https://diacare.clinic/doctor/workspace' },
  'super-admin': { label: 'Super-Admin Platform', url: 'https://diacare.clinic/super-admin' },
};

export function WebBrowserFrame({
  activePortal,
  onSelectPortal,
  children,
}: WebBrowserFrameProps) {
  return (
    <div className="flex flex-col w-full">
      {/* Desktop Web Application Browser Frame */}
      <div className="flex h-[760px] w-full flex-col overflow-hidden rounded-2xl border border-slate-300/80 bg-white shadow-[0_24px_60px_-15px_rgba(15,23,42,0.16)]">
        {/* Browser Chrome Bar */}
        <div className="flex h-[46px] shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-slate-100/90 px-4">
          {/* Window Controls + Portal Tabs */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="hidden sm:flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto">
              {(Object.keys(PORTAL_META) as WebPortalTab[]).map((key) => {
                const active = activePortal === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onSelectPortal(key)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    {PORTAL_META[key].label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Address Bar */}
          <div className="hidden md:flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 min-w-[240px] max-w-[340px]">
            <Lock className="h-3 w-3 shrink-0 text-emerald-700" />
            <span className="font-mono text-[11px] truncate">{PORTAL_META[activePortal].url}</span>
            <RotateCw className="ml-auto h-3 w-3 shrink-0 text-slate-400" />
          </div>
        </div>

        {/* Web Viewport */}
        <div className="flex-1 overflow-y-auto bg-white device-scroll">{children}</div>
      </div>

      {/* Caption below frame */}
      <div className="mt-3 flex items-center justify-between px-1 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <Globe className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-medium text-slate-700">
            Web Application Frame · {PORTAL_META[activePortal].label}
          </span>
        </div>
        <span className="font-mono text-[11px] text-slate-400">Live Shared State</span>
      </div>
    </div>
  );
}
