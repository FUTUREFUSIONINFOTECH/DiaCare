/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Monitor, RotateCcw, Smartphone, Columns2, CheckCircle2, X } from 'lucide-react';
import { DiaCareProvider, useDiaCare } from './context/DiaCareContext';
import { PreviewMode, WebPortalTab } from './types/diacare';
import { MobileDeviceFrame } from './components/mobile/MobileDeviceFrame';
import { MobileApp } from './components/mobile/MobileApp';
import { WebBrowserFrame } from './components/web/WebBrowserFrame';
import { PatientWebPortal } from './components/web/PatientWebPortal';
import { ClinicAdminPortal } from './components/web/ClinicAdminPortal';
import { DoctorPortal } from './components/web/DoctorPortal';
import { SuperAdminPortal } from './components/web/SuperAdminPortal';

function PresentationWorkspace() {
  const { lastSyncBanner, dismissSyncBanner, resetDemoState } = useDiaCare();
  const [previewMode, setPreviewMode] = useState<PreviewMode>('dual');
  const [activeWebPortal, setActiveWebPortal] = useState<WebPortalTab>('admin');
  const [showChecklist, setShowChecklist] = useState(false);

  const renderWebPortal = () => {
    switch (activeWebPortal) {
      case 'patient-web':
        return <PatientWebPortal />;
      case 'admin':
        return <ClinicAdminPortal />;
      case 'doctor':
        return <DoctorPortal />;
      case 'super-admin':
        return <SuperAdminPortal />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-8 px-6 py-3">
          {/* Zone 1: Single-line Brand Wordmark */}
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            DiaCare Clinic
          </span>

          {/* Zone 2: Concise Preview Controls */}
          <nav className="hidden lg:flex items-center gap-6">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'dual', label: 'Dual Preview', Icon: Columns2 },
                  { id: 'mobile', label: 'Mobile Frame', Icon: Smartphone },
                  { id: 'web', label: 'Web Frame', Icon: Monitor },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPreviewMode(id)}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    previewMode === id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-5 text-xs font-medium text-slate-600">
              {(
                [
                  { id: 'patient-web', label: 'Patient Web' },
                  { id: 'admin', label: 'Clinic Admin' },
                  { id: 'doctor', label: 'Doctor' },
                  { id: 'super-admin', label: 'Super Admin' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveWebPortal(item.id);
                    if (previewMode === 'mobile') setPreviewMode('dual');
                  }}
                  className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                    activeWebPortal === item.id
                      ? 'border-b-2 border-teal-700 font-semibold text-slate-900'
                      : 'hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </nav>

          {/* Zone 3: Primary Reset Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={resetDemoState}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo
            </button>
          </div>
        </div>

        {/* Mobile / Tablet View Switcher */}
        <div className="flex lg:hidden items-center justify-between gap-2 border-t border-slate-100 px-4 py-2 overflow-x-auto">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewMode('mobile')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                previewMode === 'mobile' || previewMode === 'dual'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Mobile Frame
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('web')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                previewMode === 'web' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Web Frame
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowChecklist((v) => !v)}
            className="text-xs font-medium text-teal-700 whitespace-nowrap shrink-0"
          >
            Demo Checklist
          </button>
        </div>
      </header>

      {/* Live Cross-Frame Sync Feedback Bar */}
      {lastSyncBanner && (
        <div className="border-b border-teal-200 bg-teal-50/90 px-6 py-2">
          <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 text-xs text-teal-900">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-700" />
              <span className="font-medium">{lastSyncBanner}</span>
            </div>
            <button
              type="button"
              onClick={dismissSyncBanner}
              aria-label="Dismiss notification"
              className="rounded p-1 text-teal-700 hover:bg-teal-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Presentation Stage */}
      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-4 sm:px-6 py-6">
        {previewMode === 'dual' && (
          <div className="flex flex-col xl:flex-row items-center xl:items-start gap-8">
            {/* Left: Patient Mobile App inside 375px Device Frame */}
            <div className="shrink-0">
              <MobileDeviceFrame>
                <MobileApp />
              </MobileDeviceFrame>
            </div>

            {/* Right: Website & Portals inside Desktop Browser Frame */}
            <div className="w-full flex-1 min-w-0">
              <WebBrowserFrame
                activePortal={activeWebPortal}
                onSelectPortal={setActiveWebPortal}
              >
                {renderWebPortal()}
              </WebBrowserFrame>
            </div>
          </div>
        )}

        {previewMode === 'mobile' && (
          <div className="flex flex-1 items-start justify-center py-2">
            <MobileDeviceFrame>
              <MobileApp />
            </MobileDeviceFrame>
          </div>
        )}

        {previewMode === 'web' && (
          <div className="mx-auto w-full max-w-[1440px]">
            <WebBrowserFrame
              activePortal={activeWebPortal}
              onSelectPortal={setActiveWebPortal}
            >
              {renderWebPortal()}
            </WebBrowserFrame>
          </div>
        )}

        {/* Collapsible Demo Acceptance Guide */}
        <section className="mt-8 border-t border-slate-200 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                DiaCare Clinic · Interactive Prototype & Workflow Scope
              </h2>
              <p className="text-xs text-slate-500">
                Both frames share live application state. Actions performed on Mobile appear instantaneously across Clinic Admin, Doctor, and Patient Web views.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowChecklist((v) => !v)}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {showChecklist ? 'Hide Demo Acceptance Checklist' : 'Show Demo Acceptance Checklist'}
            </button>
          </div>

          {showChecklist && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-700">
              <div>
                <div className="font-semibold text-slate-900">1. Appointment Triage</div>
                <p className="mt-1 text-slate-600">
                  Choose Consultation, Blood Test, or Existing Report Review in the Mobile App. Blood Test reveals Fasting / Post-meal (PP) / Other and test name.
                </p>
              </div>
              <div>
                <div className="font-semibold text-slate-900">2. Clinic Admin & Reschedule</div>
                <p className="mt-1 text-slate-600">
                  In Clinic Admin, confirm with clinic-authored prep instructions or propose another slot. Respond to the reschedule proposal in the Mobile App.
                </p>
              </div>
              <div>
                <div className="font-semibold text-slate-900">3. Lab Reports, Doctor & Learning</div>
                <p className="mt-1 text-slate-600">
                  Update lab sample status and attach a report in Admin, verify Patient ID (DC-2026-0418 / 1988) in Doctor Portal, and test E-Book / Course simulated checkouts.
                </p>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <DiaCareProvider>
      <PresentationWorkspace />
    </DiaCareProvider>
  );
}
