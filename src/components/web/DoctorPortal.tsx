import React, { useState } from 'react';
import { Calendar, FileText, KeyRound, LogOut, Search, Stethoscope } from 'lucide-react';
import { useDiaCare } from '../../context/DiaCareContext';
import { AppointmentPurpose } from '../../types/diacare';
import { formatPurpose, formatStatusLabel } from '../../utils/formatters';
import { PrescriptionAndReportViewer } from '../shared/PrescriptionAndReportViewer';

export function DoctorPortal() {
  const {
    doctors,
    loggedInDoctorId,
    loginDoctor,
    logoutDoctor,
    changeDoctorPassword,
    patients,
    appointments,
    documents,
    consultations,
    saveConsultationRecord,
    updatePatientNextReview,
  } = useDiaCare();

  const [loginUser, setLoginUser] = useState('dr.rao');
  const [loginPass, setLoginPass] = useState('doctor123');
  const [loginErr, setLoginErr] = useState<string | null>(null);

  const [showPassPanel, setShowPassPanel] = useState(false);
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [lookupInput, setLookupInput] = useState('DC-2026-0418');
  const [selectedPatientId, setSelectedPatientId] = useState<string>('DC-2026-0418');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [activeAptId, setActiveAptId] = useState<string | undefined>(undefined);
  const [activePurpose, setActivePurpose] = useState<AppointmentPurpose>('CONSULTATION');

  // Consultation Form
  const [notes, setNotes] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [carePlan, setCarePlan] = useState('');
  const [prescription, setPrescription] = useState('');
  const [medName, setMedName] = useState('Metformin XR 500 mg');
  const [medDose, setMedDose] = useState('0 - 0 - 1');
  const [medDays, setMedDays] = useState('90 Days');
  const [nextReviewDate, setNextReviewDate] = useState('2027-01-15');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  if (!loggedInDoctorId) {
    return (
      <div className="min-h-full bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <div className="text-xs font-semibold text-teal-700">DiaCare Clinical</div>
            <h1 className="mt-1 text-xl font-bold text-slate-900">Doctor Portal Sign In</h1>
            <p className="mt-1 text-xs text-slate-500">
              Sign in with the doctor username and password configured in Super Admin.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = loginDoctor(loginUser, loginPass);
              if (!res.ok) setLoginErr(res.error || 'Login failed');
              else setLoginErr(null);
            }}
            className="space-y-3"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700">Doctor Username</label>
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
              Sign In to Doctor Workspace
            </button>
          </form>

          <div className="border-t border-slate-200 pt-3 space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-600">
              Registered Doctor Accounts (Quick Fill)
            </div>
            {doctors.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setLoginUser(d.username);
                  setLoginPass(d.password);
                  setLoginErr(null);
                }}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs hover:border-teal-600"
              >
                <span className="font-medium text-slate-900">{d.name}</span>
                <span className="font-mono text-teal-700">{d.username}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const activeDoctor = doctors.find((d) => d.id === loggedInDoctorId) || doctors[0];
  const mySchedule = appointments.filter(
    (a) => a.doctorId === activeDoctor.id && (a.status === 'CONFIRMED' || a.status === 'COMPLETED')
  );

  const patient = patients.find((p) => p.id === selectedPatientId) || null;
  const patientDocs = patient ? documents.filter((d) => d.patientId === patient.id) : [];
  const patientPrescriptions = patientDocs.filter((d) => d.category === 'Prescription');
  const patientLabReports = patientDocs.filter((d) => d.category === 'Lab Report');
  const patientHistory = patient ? consultations.filter((c) => c.patientId === patient.id) : [];

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = lookupInput.trim().toUpperCase();
    const match = patients.find((p) => p.id.toUpperCase() === clean);
    if (!match) {
      setLookupError(`No patient found with ID "${clean}".`);
    } else {
      setLookupError(null);
      setSelectedPatientId(match.id);
    }
  };

  const handleSaveConsultation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient || !diagnosis.trim()) return;
    saveConsultationRecord({
      appointmentId: activeAptId,
      patientId: patient.id,
      doctorId: activeDoctor.id,
      purpose: activePurpose,
      notes,
      diagnosis,
      carePlan,
      prescription: prescription || `${medName} (${medDose}) for ${medDays}`,
      prescriptionRows: medName.trim()
        ? [
            {
              medicine: medName.trim(),
              dosage: medDose.trim(),
              duration: medDays.trim(),
              instructions: carePlan.trim() || 'As directed',
            },
          ]
        : undefined,
      nextReviewDate,
    });
    setNotes('');
    setDiagnosis('');
    setCarePlan('');
    setPrescription('');
    setSavedNotice(
      `Consultation saved and Next Review Date (${nextReviewDate}) updated for ${patient.id}.`
    );
  };

  return (
    <div className="min-h-full bg-slate-50 text-slate-900">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-3.5">
        <div>
          <div className="text-xs text-slate-500">
            {activeDoctor.name} · <span className="font-mono">{activeDoctor.username}</span>
          </div>
          <h1 className="text-base font-bold text-slate-900">
            Patient History, Prescriptions, Lab Reports & Next Review
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPassPanel((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <KeyRound className="h-3.5 w-3.5" />
            Change Password
          </button>
          <button
            type="button"
            onClick={logoutDoctor}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {showPassPanel && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const res = changeDoctorPassword(currPass, newPass);
            if (!res.ok) setPassMsg({ ok: false, text: res.error || 'Failed' });
            else {
              setPassMsg({
                ok: true,
                text: 'Password updated and synced with Super Admin.',
              });
              setCurrPass('');
              setNewPass('');
            }
          }}
          className="border-b border-slate-200 bg-teal-50/40 px-6 py-3 flex flex-wrap items-center gap-3"
        >
          <input
            type="password"
            required
            value={currPass}
            onChange={(e) => setCurrPass(e.target.value)}
            placeholder="Current password"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
          />
          <input
            type="password"
            required
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            placeholder="New password"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white"
          >
            Update & Sync
          </button>
          {passMsg && (
            <span className={`text-xs font-medium ${passMsg.ok ? 'text-emerald-800' : 'text-rose-700'}`}>
              {passMsg.text}
            </span>
          )}
        </form>
      )}

      <div className="p-5 grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Column: Patient ID Search & Assigned Schedule */}
        <div className="xl:col-span-4 space-y-4">
          <form
            onSubmit={handleLookup}
            className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
          >
            <div className="text-xs font-bold text-slate-900">
              Search by Patient ID (Full Details)
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="Enter Patient ID (e.g. DC-2026-0418)"
                className="w-full rounded-lg border border-slate-300 py-2 pl-8 pr-3 font-mono text-xs uppercase"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {patients.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setLookupInput(p.id);
                    setSelectedPatientId(p.id);
                    setLookupError(null);
                  }}
                  className="rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[10px] text-slate-700 hover:border-teal-600"
                >
                  {p.id} · {p.name.split(' ')[0]}
                </button>
              ))}
            </div>
            {lookupError && (
              <div className="rounded-lg bg-rose-50 p-2 text-xs text-rose-800">{lookupError}</div>
            )}
            <button
              type="submit"
              className="w-full rounded-lg bg-teal-700 py-2 text-xs font-semibold text-white hover:bg-teal-800"
            >
              Load Patient Full History
            </button>
          </form>

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <Stethoscope className="h-4 w-4 text-teal-700" />
              My Assigned Schedule ({mySchedule.length})
            </div>
            {mySchedule.length === 0 ? (
              <p className="text-xs text-slate-500">
                No confirmed consultations assigned yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-200">
                {mySchedule.map((apt) => {
                  const pt = patients.find((p) => p.id === apt.patientId);
                  return (
                    <button
                      key={apt.id}
                      type="button"
                      onClick={() => {
                        setLookupInput(apt.patientId);
                        setSelectedPatientId(apt.patientId);
                        setActiveAptId(apt.id);
                        setActivePurpose(apt.purpose);
                      }}
                      className="w-full py-2.5 text-left hover:bg-slate-50"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-900">
                          {pt?.name || apt.patientId}
                        </span>
                        <span className="font-mono text-[11px] text-teal-700">
                          {apt.confirmedSlot}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {formatPurpose(apt.purpose)} · {formatStatusLabel(apt.status)}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Full Patient Details, Prescriptions, Lab Reports & Next Review */}
        <div className="xl:col-span-8 space-y-4">
          {patient && (
            <>
              <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-teal-700">
                    Full Patient Record · {patient.id}
                  </div>
                  <div className="text-base font-bold text-slate-900">{patient.name}</div>
                  <div className="text-xs text-slate-600">
                    {patient.diabetesType} · DOB {patient.dob} · Blood Group {patient.bloodGroup}
                  </div>
                </div>

                {/* Quick Next Review Date Updater */}
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
                  <Calendar className="h-4 w-4 text-teal-700" />
                  <div>
                    <div className="text-[10px] text-slate-500">Next Review Date</div>
                    <input
                      type="date"
                      value={patient.nextReviewDate || nextReviewDate}
                      onChange={(e) => updatePatientNextReview(patient.id, e.target.value)}
                      className="bg-transparent font-mono text-xs font-semibold text-slate-900 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Lab Reports */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                    <FileText className="h-4 w-4 text-teal-700" />
                    Lab Reports ({patientLabReports.length})
                  </div>
                  <div className="space-y-3">
                    {patientLabReports.map((doc) => (
                      <div key={doc.id} className="rounded-lg border border-slate-200 p-3 space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-900">{doc.title}</span>
                          <span className="font-mono text-slate-500">{doc.documentDate}</span>
                        </div>
                        <PrescriptionAndReportViewer doc={doc} compact />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Prescriptions */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <div className="text-xs font-bold text-slate-900">
                    Prescriptions ({patientPrescriptions.length})
                  </div>
                  <div className="space-y-3">
                    {patientPrescriptions.map((doc) => (
                      <div key={doc.id} className="rounded-lg border border-slate-200 p-3 space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-900">{doc.title}</span>
                          <span className="font-mono text-slate-500">{doc.documentDate}</span>
                        </div>
                        <PrescriptionAndReportViewer doc={doc} compact />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Prior Consultation History */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                <div className="text-xs font-bold text-slate-900">
                  Consultation History ({patientHistory.length})
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {patientHistory.map((c) => (
                    <div key={c.id} className="rounded-lg border border-slate-200 p-3 text-xs space-y-1">
                      <div className="flex justify-between text-slate-500">
                        <span className="font-semibold text-slate-800">{c.doctorName}</span>
                        <span className="font-mono">{c.visitDate}</span>
                      </div>
                      <div className="font-semibold text-slate-900">{c.diagnosis}</div>
                      <div className="text-slate-600">{c.prescription}</div>
                      {c.nextReviewDate && (
                        <div className="font-mono text-[11px] font-semibold text-teal-700">
                          Next Review: {c.nextReviewDate}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Document Consultation, Prescription Table & Next Review */}
              <form
                onSubmit={handleSaveConsultation}
                className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold text-slate-900">
                    Add Consultation, Prescription & Next Review Date
                  </div>
                  <select
                    value={activePurpose}
                    onChange={(e) => setActivePurpose(e.target.value as AppointmentPurpose)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
                  >
                    <option value="CONSULTATION">Doctor Consultation</option>
                    <option value="EXISTING_REPORT_REVIEW">Lab Report Review Outcome</option>
                  </select>
                </div>

                {savedNotice && (
                  <div className="rounded-lg bg-emerald-50 p-2.5 text-xs text-emerald-800">
                    {savedNotice}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      Diagnosis / Impression
                    </label>
                    <input
                      type="text"
                      required
                      value={diagnosis}
                      onChange={(e) => setDiagnosis(e.target.value)}
                      placeholder="e.g. Type 2 Diabetes — Glycemic target achieved"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Next Review Date
                    </label>
                    <input
                      type="date"
                      value={nextReviewDate}
                      onChange={(e) => setNextReviewDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700">
                      Medicine Name
                    </label>
                    <input
                      type="text"
                      value={medName}
                      onChange={(e) => setMedName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700">Dosage</label>
                    <input
                      type="text"
                      value={medDose}
                      onChange={(e) => setMedDose(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700">Days</label>
                    <input
                      type="text"
                      value={medDays}
                      onChange={(e) => setMedDays(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Clinical notes & lab interpretation"
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={carePlan}
                    onChange={(e) => setCarePlan(e.target.value)}
                    placeholder="Care plan & dietary instructions"
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-lg bg-teal-700 px-5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  Save Consultation & Update Next Review
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
