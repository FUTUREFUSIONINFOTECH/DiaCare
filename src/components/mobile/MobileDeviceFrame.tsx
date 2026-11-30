import React from 'react';
import { Battery, Signal, Wifi } from 'lucide-react';

interface MobileDeviceFrameProps {
  children: React.ReactNode;
}

export function MobileDeviceFrame({ children }: MobileDeviceFrameProps) {
  return (
    <div className="flex flex-col items-center">
      {/* Smartphone Hardware Chassis (375px internal screen width) */}
      <div className="relative rounded-[46px] bg-slate-900 p-[11px] shadow-[0_24px_60px_-15px_rgba(15,23,42,0.28)] ring-1 ring-slate-800/80">
        {/* Side Hardware Buttons */}
        <div className="absolute -left-[3px] top-[104px] h-7 w-[3px] rounded-l bg-slate-700" />
        <div className="absolute -left-[3px] top-[146px] h-12 w-[3px] rounded-l bg-slate-700" />
        <div className="absolute -left-[3px] top-[204px] h-12 w-[3px] rounded-l bg-slate-700" />
        <div className="absolute -right-[3px] top-[162px] h-16 w-[3px] rounded-r bg-slate-700" />

        {/* Screen Viewport: 375px x 760px */}
        <div className="relative flex h-[760px] w-[375px] flex-col overflow-hidden rounded-[36px] bg-white text-slate-900">
          {/* iOS-style Status Bar + Dynamic Island */}
          <div className="relative z-30 flex h-[44px] shrink-0 items-center justify-between bg-white px-6 pt-1 select-none">
            <span className="font-mono text-[12px] font-semibold tracking-tight text-slate-900 tabular-nums">
              9:41
            </span>
            <div className="absolute left-1/2 top-[10px] h-[24px] w-[96px] -translate-x-1/2 rounded-full bg-slate-950 flex items-center justify-end pr-2.5">
              <span className="h-2 w-2 rounded-full bg-slate-800 ring-1 ring-slate-700" />
            </div>
            <div className="flex items-center gap-1.5 text-slate-900">
              <Signal className="h-3.5 w-3.5" strokeWidth={2.2} />
              <Wifi className="h-3.5 w-3.5" strokeWidth={2.2} />
              <Battery className="h-4 w-4" strokeWidth={2.2} />
            </div>
          </div>

          {/* App Mount Area */}
          <div className="relative flex-1 overflow-hidden flex flex-col bg-slate-50">
            {children}
          </div>

          {/* Home Indicator */}
          <div className="flex h-[20px] shrink-0 items-center justify-center bg-white">
            <div className="h-[4px] w-[120px] rounded-full bg-slate-900/25" />
          </div>
        </div>
      </div>

      {/* Caption below device */}
      <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
        <span className="font-medium text-slate-700">Patient Mobile App</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">375 × 760 px</span>
      </div>
    </div>
  );
}
