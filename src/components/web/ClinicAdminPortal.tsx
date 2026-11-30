import React, { useState } from 'react';
import {
  Bell,
  Calendar,
  CheckCircle2,
  FlaskConical,
  KeyRound,
  LogOut,
  Search,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { useDiaCare } from '../../context/DiaCareContext';
import { Appointment, SampleStatus } from '../../types/diacare';
import {
  formatPurpose,
  formatSampleStatus,
  formatStatusLabel,
  formatTiming,
  getStatusTextClass,
} from '../../utils/formatters';

type AdminTab = 'queue' | 'lab' | 'register-patient' | 'calendars' | 'patients' | 'account';

export function ClinicAdminPortal() {
  const {
    clinics,
    doctors,
    patients,
    labTemplates,
    appointments,
    documents,
    loggedInAdminBranchId,
    loginAdmin,
    logoutAdmin,
    changeAdminPassword,
    adminRegisterPatient,
    adminConfirmAppointment,
    adminProposeReschedule,
    adminDeclineAppointment,
    updateLabSampleStatus,
    attachVerifiedLabReport,
    sendPhotoReminderToPatient,
  } = useDiaCare();

  const [loginUser, setLoginUser] = useState('admin.indiranagar');
  const [loginPass, setLoginPass] = useState('clinic123');
  const [loginErr, setLoginErr] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>('queue');
  const [purposeFilter, setPurposeFilter] = useState<'ALL' | Appointment['purpose']>('ALL');

  // Change password state
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Admin Patient Registration state
  const [pName, setPName] = useState('');
  const [pPhone, setPPhone] = useState('');
  const [pEmail, setPEmail] = useState('');
  const [pDob, setPDob] = useState('1991-04-15');
  const [pBlood, setPBlood] = useState('B+');
  const [pType, setPType] = useState('Type 2 Diabetes');
  const [pPassword, setPPassword] = useState('patient123');
  const [createdPatientBanner, setCreatedPatientBanner] = useState<string | null>(null);

  // Action panel state
  const [selectedAptId, setSelectedAptId] = useState<string | null>(
    appointments.find((a) => a.status === 'REQUESTED')?.id || null
  );
  const [confirmDate, setConfirmDate] = useState('');
  const [confirmSlot, setConfirmSlot] = useState('');
  const [confirmDoctorId, setConfirmDoctorId] = useState(doctors[0].id);
  const [selectedLabTplId, setSelectedLabTplId] = useState(labTemplates[0].id);
  const [prepInstructions, setPrepInstructions] = useState(labTemplates[0].defaultPrepInstructions);
  const [bringPrior, setBringPrior] = useState(true);
  const [rescheduleDate, setRescheduleDate] = useState('2026-12-03');
  const [rescheduleSlot, setRescheduleSlot] = useState('11:30 AM');
  const [rescheduleReason, setRescheduleReason] = useState(
    'Requested slot is at capacity; alternate slot reserved for you.'
  );
  const [declineReason, setDeclineReason] = useState('Lab sample collection closed for requested window.');
  const [actionError, setActionError] = useState<string | null>(null);

  // Report upload state
  const [reportAptId, setReportAptId] = useState<string | null>(null);
  const [reportTitle, setReportTitle] = useState('');
  const [reportSummary, setReportSummary] = useState(
    'HbA1c 6.7%, Fasting Glucose 110 mg/dL — Verified by DiaCare Clinical Pathologist.'
  );

  // Patient directory search
  const [patientQuery, setPatientQuery] = useState('');
  const [activePatientLookupId, setActivePatientLookupId] = useState(patients[0].id);

  if (!loggedInAdminBranchId) {
    return (
      <div className="min-h-full bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <div className="text-xs font-semibold text-teal-700">DiaCare Operations</div>
            <h1 className="mt-1 text-xl font-bold text-slate-900">Clinic Admin & Lab Login</h1>
            <p className="mt-1 text-xs text-slate-500">
              Sign in with the branch admin or lab credentials created in Super Admin.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = loginAdmin(loginUser, loginPass);
              if (!res.ok) setLoginErr(res.error || 'Login failed');
              else setLoginErr(null);
            }}
            className="space-y-3"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700">Username</label>
              <input
                type="text"
                required
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Password</label>
              <input
                type="password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            {loginErr && (
              <div className="rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">{loginErr}</div>
            )}
            <button
              type="submit"
              className="w-full rounded-lg bg-teal-700 py-2.5 text-xs font-semibold text-white hover:bg-teal-800"
            >
              Sign In to Clinic Admin
            </button>
          </form>

          <div className="border-t border-slate-200 pt-3 space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-600">
              Registered Branch Credentials (Quick Fill)
            </div>
            {clinics.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setLoginUser(c.adminUsername);
                  setLoginPass(c.adminPassword);
                  setLoginErr(null);
                }}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs hover:border-teal-600"
              >
                <span className="font-medium text-slate-900">{c.name.split(' — ')[0]}</span>
                <span className="font-mono text-teal-700">{c.adminUsername}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const activeBranch = clinics.find((c) => c.id === loggedInAdminBranchId) || clinics[0];
  const selectedApt = appointments.find((a) => a.id === selectedAptId) || null;

  const selectForAction = (apt: Appointment) => {
    setSelectedAptId(apt.id);
    setConfirmDate(apt.requestedDate);
    setConfirmSlot(apt.requestedSlot);
    setActionError(null);
    if (apt.purpose === 'BLOOD_TEST' && apt.labBooking) {
      const matched =
        labTemplates.find((t) => t.timing === apt.labBooking?.testTiming) || labTemplates[0];
      setSelectedLabTplId(matched.id);
      setPrepInstructions(matched.defaultPrepInstructions);
    }
  };

  const pendingConsults = appointments.filter(
    (a) =>
      a.purpose === 'CONSULTATION' &&
      ['REQUESTED', 'UNDER_REVIEW', 'PATIENT_REQUESTED_ALTERNATE'].includes(a.status)
  ).length;
  const pendingLabRequests = appointments.filter(
    (a) =>
      a.purpose === 'BLOOD_TEST' &&
      ['REQUESTED', 'UNDER_REVIEW', 'PATIENT_REQUESTED_ALTERNATE'].includes(a.status)
  ).length;
  const pendingReportReviews = appointments.filter(
    (a) => a.purpose === 'EXISTING_REPORT_REVIEW' && ['REQUESTED', 'UNDER_REVIEW'].includes(a.status)
  ).length;
  const confirmedCount = appointments.filter((a) => a.status === 'CONFIRMED').length;
  const sampleCollectedCount = appointments.filter(
    (a) =>
      a.labBooking?.sampleStatus === 'SAMPLE_COLLECTED' ||
      a.labBooking?.sampleStatus === 'PROCESSING'
  ).length;
  const reportsReadyCount = appointments.filter(
    (a) =>
      a.labBooking?.sampleStatus === 'REPORT_READY' ||
      a.labBooking?.sampleStatus === 'REPORT_COLLECTED'
  ).length;

  const filteredQueue = appointments.filter(
    (a) => purposeFilter === 'ALL' || a.purpose === purposeFilter
  );
  const labBookings = appointments.filter((a) => a.purpose === 'BLOOD_TEST');

  const filteredPatients = patients.filter(
    (p) =>
      p.id.toLowerCase().includes(patientQuery.toLowerCase()) ||
      p.name.toLowerCase().includes(patientQuery.toLowerCase()) ||
      p.phone.includes(patientQuery)
  );
  const inspectedPatient = patients.find((p) => p.id === activePatientLookupId) || patients[0];

  return (
    <div className="min-h-full bg-slate-50 text-slate-900">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-3.5">
        <div>
          <div className="text-xs text-slate-500">
            {activeBranch.name} · Admin: <span className="font-mono">{activeBranch.adminUsername}</span>
          </div>
          <h1 className="text-base font-bold text-slate-900">
            Clinic Admin & Lab Operations
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 overflow-x-auto">
            {(
              [
                { id: 'queue', label: 'Queue' },
                { id: 'lab', label: 'Lab Samples & Reports' },
                { id: 'register-patient', label: 'Register Patient' },
                { id: 'calendars', label: 'Calendars' },
                { id: 'patients', label: 'Patients' },
                { id: 'account', label: 'Password' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  tab === t.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 border-b border-slate-200 bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        {[
          { label: 'Pending Consultations', val: pendingConsults },
          { label: 'Blood-Test Requests', val: pendingLabRequests },
          { label: 'Report-Review Visits', val: pendingReportReviews },
          { label: 'Confirmed Bookings', val: confirmedCount },
          { label: 'Samples In Lab', val: sampleCollectedCount },
          { label: 'Reports Ready/Collected', val: reportsReadyCount },
        ].map((kpi) => (
          <div key={kpi.label} className="px-4 py-3">
            <div className="text-[11px] text-slate-500 truncate">{kpi.label}</div>
            <div className="mt-0.5 font-mono text-xl font-bold text-slate-900 tabular-nums">
              {kpi.val}
            </div>
          </div>
        ))}
      </div>

      <div className="p-5">
        {tab === 'queue' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
                <span className="text-xs font-bold text-slate-900">
                  Incoming & Active Requests
                </span>
                <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5">
                  {(
                    [
                      { id: 'ALL', label: 'All' },
                      { id: 'CONSULTATION', label: 'Consultation' },
                      { id: 'BLOOD_TEST', label: 'Blood Test' },
                      { id: 'EXISTING_REPORT_REVIEW', label: 'Report Review' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setPurposeFilter(f.id)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${
                        purposeFilter === f.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-slate-200">
                {filteredQueue.map((apt) => {
                  const patient = patients.find((p) => p.id === apt.patientId);
                  const selected = selectedAptId === apt.id;
                  return (
                    <button
                      key={apt.id}
                      type="button"
                      onClick={() => selectForAction(apt)}
                      className={`w-full p-4 text-left transition-colors ${
                        selected ? 'bg-teal-50/50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={`font-semibold ${getStatusTextClass(apt.status)}`}>
                          {formatStatusLabel(apt.status)}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {apt.ticketCode || apt.id}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                        <div className="text-sm font-semibold text-slate-900">
                          {patient?.name || apt.patientId}{' '}
                          <span className="font-mono text-xs font-normal text-slate-500">
                            ({apt.patientId})
                          </span>
                        </div>
                        <div className="font-mono text-xs text-slate-700 tabular-nums">
                          {apt.confirmedDate || apt.requestedDate} ·{' '}
                          {apt.confirmedSlot || apt.requestedSlot}
                        </div>
                      </div>
                      <div className="mt-1 text-xs text-slate-700">
                        Purpose: <span className="font-semibold">{formatPurpose(apt.purpose)}</span>
                      </div>
                      {apt.labBooking && (
                        <div className="mt-1 text-xs text-slate-600">
                          Lab Details:{' '}
                          <span className="font-medium">
                            {formatTiming(apt.labBooking.testTiming)}
                          </span>{' '}
                          — {apt.labBooking.testName}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Triage Action Panel */}
            <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-4 self-start space-y-4">
              {selectedApt ? (
                <>
                  <div className="border-b border-slate-200 pb-3">
                    <div className="text-xs text-slate-500">Slot Check & Triage</div>
                    <div className="mt-0.5 text-sm font-bold text-slate-900">
                      {formatPurpose(selectedApt.purpose)} · {selectedApt.patientId}
                    </div>
                    <div className="mt-1 font-mono text-xs text-slate-600 tabular-nums">
                      Requested: {selectedApt.requestedDate} at {selectedApt.requestedSlot}
                    </div>
                  </div>

                  {actionError && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                      {actionError}
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="text-xs font-bold text-slate-900">
                      1. Confirm Slot & Issue Ticket
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={confirmDate || selectedApt.requestedDate}
                        onChange={(e) => setConfirmDate(e.target.value)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                      />
                      <input
                        type="text"
                        value={confirmSlot || selectedApt.requestedSlot}
                        onChange={(e) => setConfirmSlot(e.target.value)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                      />
                    </div>

                    {selectedApt.purpose !== 'BLOOD_TEST' ? (
                      <select
                        value={confirmDoctorId}
                        onChange={(e) => setConfirmDoctorId(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      >
                        {doctors.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name} ({d.onLeave ? 'On Leave' : d.specialty})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="space-y-2 rounded-lg border border-teal-200 bg-teal-50/50 p-3">
                        <div className="text-[11px] font-bold text-teal-900">
                          Clinic-Authored Lab Preparation Instructions
                        </div>
                        <select
                          value={selectedLabTplId}
                          onChange={(e) => {
                            const tpl = labTemplates.find((t) => t.id === e.target.value);
                            setSelectedLabTplId(e.target.value);
                            if (tpl) setPrepInstructions(tpl.defaultPrepInstructions);
                          }}
                          className="w-full rounded-lg border border-teal-200 bg-white px-2.5 py-1.5 text-xs"
                        >
                          {labTemplates.map((t) => (
                            <option key={t.id} value={t.id}>
                              Template: {t.name}
                            </option>
                          ))}
                        </select>
                        <textarea
                          rows={3}
                          value={prepInstructions}
                          onChange={(e) => setPrepInstructions(e.target.value)}
                          className="w-full rounded-lg border border-teal-200 bg-white px-2.5 py-2 text-xs"
                        />
                        <label className="flex items-center gap-2 text-[11px] text-teal-900">
                          <input
                            type="checkbox"
                            checked={bringPrior}
                            onChange={(e) => setBringPrior(e.target.checked)}
                            className="accent-teal-700"
                          />
                          Remind patient to bring relevant prior reports
                        </label>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        const res = adminConfirmAppointment({
                          appointmentId: selectedApt.id,
                          confirmedDate: confirmDate || selectedApt.requestedDate,
                          confirmedSlot: confirmSlot || selectedApt.requestedSlot,
                          doctorId:
                            selectedApt.purpose !== 'BLOOD_TEST' ? confirmDoctorId : undefined,
                          labServiceId:
                            selectedApt.purpose === 'BLOOD_TEST' ? selectedLabTplId : undefined,
                          preparationInstructions:
                            selectedApt.purpose === 'BLOOD_TEST' ? prepInstructions : undefined,
                          bringPriorReportsReminder: bringPrior,
                        });
                        if (!res.ok && res.error) setActionError(res.error);
                        else setActionError(null);
                      }}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-700 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Confirm Slot & Notify Patient
                    </button>
                  </div>

                  <div className="space-y-2 border-t border-slate-200 pt-3">
                    <div className="text-xs font-bold text-slate-900">
                      2. Propose Another Slot (If Unavailable)
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={rescheduleDate}
                        onChange={(e) => setRescheduleDate(e.target.value)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                      />
                      <input
                        type="text"
                        value={rescheduleSlot}
                        onChange={(e) => setRescheduleSlot(e.target.value)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                      />
                    </div>
                    <input
                      type="text"
                      value={rescheduleReason}
                      onChange={(e) => setRescheduleReason(e.target.value)}
                      placeholder="Reason for rescheduling"
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        adminProposeReschedule({
                          appointmentId: selectedApt.id,
                          proposedDate: rescheduleDate,
                          proposedSlot: rescheduleSlot,
                          reason: rescheduleReason,
                        })
                      }
                      className="w-full rounded-lg border border-amber-300 bg-amber-50 py-2 text-xs font-semibold text-amber-900"
                    >
                      Send Reschedule Proposal
                    </button>
                  </div>

                  <div className="space-y-2 border-t border-slate-200 pt-3">
                    <div className="text-xs font-bold text-slate-900">3. Decline with Reason</div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={declineReason}
                        onChange={(e) => setDeclineReason(e.target.value)}
                        className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => adminDeclineAppointment(selectedApt.id, declineReason)}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-8 text-center text-xs text-slate-500">
                  Select a request from the queue to verify slots and confirm or reschedule.
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'lab' && (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <FlaskConical className="h-4 w-4 text-teal-700" />
                Lab Sample Collection, Processing, Report Ready & Collected Tracking
              </div>
            </div>
            <div className="divide-y divide-slate-200">
              {labBookings.map((apt) => {
                const patient = patients.find((p) => p.id === apt.patientId);
                const currentSample = apt.labBooking?.sampleStatus || 'SCHEDULED';
                return (
                  <div key={apt.id} className="p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-slate-900">
                          {apt.labBooking?.testName} ·{' '}
                          <span className="font-mono text-xs text-teal-700">
                            {apt.ticketCode || apt.id}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500">
                          {patient?.name} ({apt.patientId}) ·{' '}
                          {formatTiming(apt.labBooking?.testTiming || 'OTHER')} ·{' '}
                          {apt.confirmedDate || apt.requestedDate}{' '}
                          {apt.confirmedSlot || apt.requestedSlot}
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-teal-700">
                        {formatSampleStatus(currentSample)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          'SCHEDULED',
                          'ARRIVED',
                          'SAMPLE_COLLECTED',
                          'PROCESSING',
                          'REPORT_READY',
                          'REPORT_COLLECTED',
                          'NO_SHOW',
                        ] as SampleStatus[]
                      ).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateLabSampleStatus(apt.id, st)}
                          className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                            currentSample === st
                              ? 'border-teal-700 bg-teal-700 text-white'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {formatSampleStatus(st)}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setReportAptId(reportAptId === apt.id ? null : apt.id);
                          setReportTitle(`${apt.labBooking?.testName} — Verified Lab Report`);
                        }}
                        className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Attach Report
                      </button>
                    </div>

                    {reportAptId === apt.id && (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
                        <input
                          type="text"
                          value={reportTitle}
                          onChange={(e) => setReportTitle(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={reportSummary}
                          onChange={(e) => setReportSummary(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            attachVerifiedLabReport({
                              appointmentId: apt.id,
                              reportTitle,
                              summary: reportSummary,
                            });
                            setReportAptId(null);
                          }}
                          className="rounded-lg bg-teal-700 px-4 py-1.5 text-xs font-semibold text-white"
                        >
                          Verify & Notify Patient (Report Ready)
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'register-patient' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!pName.trim() || !pPhone.trim()) return;
                const created = adminRegisterPatient({
                  name: pName,
                  email: pEmail,
                  phone: pPhone,
                  dob: pDob,
                  bloodGroup: pBlood,
                  diabetesType: pType,
                  clinicId: activeBranch.id,
                  password: pPassword,
                });
                setCreatedPatientBanner(
                  `Registered ${created.name} · Patient ID: ${created.id} · Password: ${created.password}`
                );
                setPName('');
                setPPhone('');
                setPEmail('');
              }}
              className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <UserPlus className="h-4 w-4 text-teal-700" />
                Register Patient & Issue Patient ID + Password
              </div>
              {createdPatientBanner && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-900">
                  {createdPatientBanner}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                  <input
                    type="text"
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="e.g. Suresh Krishnan"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Mobile Phone</label>
                  <input
                    type="tel"
                    required
                    value={pPhone}
                    onChange={(e) => setPPhone(e.target.value)}
                    placeholder="+91 98450 55443"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Email</label>
                  <input
                    type="email"
                    value={pEmail}
                    onChange={(e) => setPEmail(e.target.value)}
                    placeholder="suresh@example.in"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Date of Birth</label>
                  <input
                    type="date"
                    value={pDob}
                    onChange={(e) => setPDob(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Blood Group</label>
                  <input
                    type="text"
                    value={pBlood}
                    onChange={(e) => setPBlood(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Condition</label>
                  <input
                    type="text"
                    value={pType}
                    onChange={(e) => setPType(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Initial Password
                  </label>
                  <input
                    type="text"
                    required
                    value={pPassword}
                    onChange={(e) => setPPassword(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-teal-700 py-2.5 text-xs font-semibold text-white hover:bg-teal-800"
              >
                Create Patient ID & Credentials
              </button>
            </form>

            <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="text-sm font-bold text-slate-900">
                Registered Patients ({patients.length})
              </div>
              <div className="divide-y divide-slate-200 text-xs">
                {patients.map((p) => (
                  <div key={p.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <div className="font-semibold text-slate-900">{p.name}</div>
                      <div className="text-slate-500">{p.phone}</div>
                    </div>
                    <div className="text-right font-mono">
                      <div className="font-semibold text-teal-700">{p.id}</div>
                      <div className="text-[11px] text-slate-500">Pass: {p.password}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'calendars' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Calendar className="h-4 w-4 text-teal-700" />
                Doctor Schedules & Slot Occupancy
              </div>
              {doctors.map((doc) => {
                const docBookings = appointments.filter(
                  (a) => a.doctorId === doc.id && a.status === 'CONFIRMED'
                );
                return (
                  <div key={doc.id} className="rounded-lg border border-slate-200 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{doc.name}</span>
                      <span className="text-[11px] text-slate-500">
                        {doc.onLeave ? 'On Leave' : doc.availableDays.join(', ')}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {doc.slots.map((s) => {
                        const occupied = docBookings.some((b) => b.confirmedSlot === s);
                        return (
                          <span
                            key={s}
                            className={`rounded-md border px-2 py-1 font-mono text-[11px] tabular-nums ${
                              occupied
                                ? 'border-amber-200 bg-amber-50 text-amber-800'
                                : 'border-slate-200 bg-slate-50 text-slate-700'
                            }`}
                          >
                            {s} {occupied ? '· Booked' : ''}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <FlaskConical className="h-4 w-4 text-teal-700" />
                Lab Collection Windows & Capacity
              </div>
              {clinics.map((c) => (
                <div key={c.id} className="rounded-lg border border-slate-200 p-3 space-y-2">
                  <div className="text-xs font-bold text-slate-900">{c.name}</div>
                  <div className="text-[11px] text-slate-500">{c.labHours}</div>
                  {c.hasLab && (
                    <div className="flex flex-wrap gap-1.5">
                      {c.earlyMorningSlots.map((slot) => {
                        const count = appointments.filter(
                          (a) =>
                            a.clinicId === c.id &&
                            a.purpose === 'BLOOD_TEST' &&
                            a.status === 'CONFIRMED' &&
                            a.confirmedSlot === slot
                        ).length;
                        return (
                          <span
                            key={slot}
                            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] text-slate-700 tabular-nums"
                          >
                            {slot} ({count}/2 bays)
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'patients' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <Users className="h-4 w-4 text-teal-700" />
                Patient Directory Lookup
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={patientQuery}
                  onChange={(e) => setPatientQuery(e.target.value)}
                  placeholder="Search by Patient ID, name, or phone"
                  className="w-full rounded-lg border border-slate-300 py-2 pl-8 pr-3 text-xs"
                />
              </div>
              <div className="divide-y divide-slate-200">
                {filteredPatients.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActivePatientLookupId(p.id)}
                    className={`flex w-full items-center justify-between py-2.5 px-2 text-left text-xs ${
                      inspectedPatient.id === p.id ? 'bg-teal-50/60 font-semibold' : ''
                    }`}
                  >
                    <div>
                      <div className="text-slate-900">{p.name}</div>
                      <div className="text-[11px] text-slate-500">{p.phone}</div>
                    </div>
                    <span className="font-mono text-teal-700">{p.id}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <div className="text-sm font-bold text-slate-900">{inspectedPatient.name}</div>
                  <div className="font-mono text-xs text-teal-700">{inspectedPatient.id}</div>
                </div>
                <button
                  type="button"
                  onClick={() => sendPhotoReminderToPatient(inspectedPatient.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900"
                >
                  <Bell className="h-3.5 w-3.5" />
                  Send Photo Backup Reminder
                </button>
              </div>
              <div className="text-xs font-bold text-slate-800">Uploaded Records</div>
              <div className="space-y-2">
                {documents
                  .filter((d) => d.patientId === inspectedPatient.id)
                  .map((d) => (
                    <div key={d.id} className="rounded-lg border border-slate-200 p-2.5 text-xs">
                      <div className="flex justify-between text-slate-500">
                        <span className="font-medium text-teal-700">{d.category}</span>
                        <span className="font-mono">{d.documentDate}</span>
                      </div>
                      <div className="mt-0.5 font-semibold text-slate-900">{d.title}</div>
                      <div className="text-slate-600">{d.summary}</div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'account' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = changeAdminPassword(currPass, newPass);
              if (!res.ok) setPassMsg({ ok: false, text: res.error || 'Failed' });
              else {
                setPassMsg({
                  ok: true,
                  text: 'Branch Admin password updated and synchronized with Super Admin.',
                });
                setCurrPass('');
                setNewPass('');
              }
            }}
            className="max-w-md rounded-xl border border-slate-200 bg-white p-5 space-y-3"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <KeyRound className="h-4 w-4 text-teal-700" />
              Update Branch Admin Password
            </div>
            <div className="text-xs text-slate-500">
              Branch: {activeBranch.name} · Username:{' '}
              <span className="font-mono font-semibold">{activeBranch.adminUsername}</span>
            </div>
            <input
              type="password"
              required
              value={currPass}
              onChange={(e) => setCurrPass(e.target.value)}
              placeholder="Current password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="password"
              required
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="New password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            {passMsg && (
              <div
                className={`rounded-lg p-2.5 text-xs ${
                  passMsg.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'
                }`}
              >
                {passMsg.text}
              </div>
            )}
            <button
              type="submit"
              className="w-full rounded-lg bg-slate-900 py-2 text-xs font-semibold text-white"
            >
              Save & Sync Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
