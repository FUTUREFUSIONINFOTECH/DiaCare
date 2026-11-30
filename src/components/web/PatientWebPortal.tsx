import React, { useState } from 'react';
import {
  Bell,
  Bookmark,
  BookOpen,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  FlaskConical,
  GraduationCap,
  KeyRound,
  LogOut,
  Play,
  Stethoscope,
  Ticket,
  User,
} from 'lucide-react';
import { useDiaCare } from '../../context/DiaCareContext';
import { CLINIC_HERO_IMAGE } from '../../data/seedData';
import {
  Appointment,
  AppointmentPurpose,
  Course,
  CourseLesson,
  DocumentCategory,
  Ebook,
  TestTiming,
} from '../../types/diacare';
import {
  formatPurpose,
  formatSampleStatus,
  formatSecondsToMMSS,
  formatStatusLabel,
  formatTiming,
  getStatusTextClass,
} from '../../utils/formatters';
import { PrescriptionAndReportViewer } from '../shared/PrescriptionAndReportViewer';
import { InteractiveVideoPlayer } from '../shared/InteractiveVideoPlayer';

type PatientWebSection = 'overview' | 'appointments' | 'records' | 'learning' | 'profile';

export function PatientWebPortal() {
  const {
    clinics,
    doctors,
    patients,
    activePatient,
    isPatientAuthenticated,
    appointments,
    documents,
    consultations,
    notifications,
    ebooks,
    bookmarks,
    courses,
    enrollments,
    orders,
    loginPatient,
    logoutPatient,
    changePatientPassword,
    updatePatientConsent,
    createAppointmentRequest,
    patientRespondReschedule,
    uploadMedicalDocument,
    purchaseEbookSimulated,
    saveEbookBookmark,
    enrollFreeCourse,
    purchasePaidCourseSimulated,
    updateLessonWatchTime,
    toggleLessonComplete,
  } = useDiaCare();

  const [section, setSection] = useState<PatientWebSection>('overview');

  // Login Form
  const [loginId, setLoginId] = useState('DC-2026-0418');
  const [loginPass, setLoginPass] = useState('patient123');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Change Password
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Appointment Form
  const [purpose, setPurpose] = useState<AppointmentPurpose>('CONSULTATION');
  const [clinicId, setClinicId] = useState(activePatient.clinicId);
  const [testTiming, setTestTiming] = useState<TestTiming>('FASTING');
  const [testName, setTestName] = useState('Fasting Blood Sugar (FBS)');
  const [requestedDate, setRequestedDate] = useState('2026-12-04');
  const [requestedSlot, setRequestedSlot] = useState('07:00 AM');
  const [notes, setNotes] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<Appointment | null>(null);

  // Records filter/sort & photo upload
  const [docFilter, setDocFilter] = useState<'ALL' | 'Lab Report' | 'Prescription' | 'Scan'>('ALL');
  const [docSort, setDocSort] = useState<'newest' | 'oldest'>('newest');
  const [docCategory, setDocCategory] = useState<DocumentCategory>('Lab Report');
  const [docTitle, setDocTitle] = useState('');
  const [docDate, setDocDate] = useState('2026-11-29');
  const [docSummary, setDocSummary] = useState('');
  const [docFileName, setDocFileName] = useState('report_photo.jpg');
  const [docImageDataUrl, setDocImageDataUrl] = useState<string | undefined>(undefined);

  // E-Book Reader & Course Video Player
  const [ebookTab, setEbookTab] = useState<'all' | 'library'>('all');
  const [readingBook, setReadingBook] = useState<Ebook | null>(null);
  const [readerPage, setReaderPage] = useState(1);
  const [courseTab, setCourseTab] = useState<'all' | 'my-courses'>('all');
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [activeLesson, setActiveLesson] = useState<CourseLesson | null>(null);

  const patientAppointments = appointments.filter((a) => a.patientId === activePatient.id);
  const patientDocs = documents
    .filter((d) => d.patientId === activePatient.id)
    .filter((d) => {
      if (docFilter === 'ALL') return true;
      if (docFilter === 'Scan') return d.category === 'Scan' || d.category === 'PDF';
      return d.category === docFilter;
    })
    .sort((a, b) =>
      docSort === 'newest'
        ? b.documentDate.localeCompare(a.documentDate)
        : a.documentDate.localeCompare(b.documentDate)
    );
  const patientConsults = consultations.filter((c) => c.patientId === activePatient.id);
  const patientNotifs = notifications.filter(
    (n) => n.recipientRole === 'patient' && n.patientId === activePatient.id
  );

  const selectedClinic = clinics.find((c) => c.id === clinicId) || clinics[0];
  const slots =
    purpose === 'BLOOD_TEST'
      ? [...selectedClinic.earlyMorningSlots, ...selectedClinic.standardSlots.slice(0, 3)]
      : selectedClinic.standardSlots;

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDocFileName(file.name);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setDocImageDataUrl(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setDocImageDataUrl(undefined);
    }
  };

  if (!isPatientAuthenticated) {
    return (
      <div className="min-h-full bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <div className="text-xs font-semibold text-teal-700">DiaCare Clinic · Patient Website</div>
            <h1 className="mt-1 text-xl font-bold text-slate-900">Patient Portal Login</h1>
            <p className="mt-1 text-xs text-slate-500">
              Sign in with the Patient ID and Password registered by Clinic Admin.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = loginPatient(loginId, loginPass);
              if (!res.ok) setLoginError(res.error || 'Login failed');
              else setLoginError(null);
            }}
            className="space-y-3"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700">Patient ID</label>
              <input
                type="text"
                required
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Password</label>
              <input
                type="password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            {loginError && (
              <div className="rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">{loginError}</div>
            )}
            <button
              type="submit"
              className="w-full rounded-lg bg-teal-700 py-2.5 text-xs font-semibold text-white hover:bg-teal-800"
            >
              Sign In to Patient Website
            </button>
          </form>

          <div className="border-t border-slate-200 pt-3 space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-600">
              Demo Patient Accounts (Admin Registered)
            </div>
            {patients.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setLoginId(p.id);
                  setLoginPass(p.password);
                  setLoginError(null);
                }}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs hover:border-teal-600"
              >
                <span className="font-medium text-slate-900">{p.name}</span>
                <span className="font-mono text-teal-700">{p.id}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-white text-slate-900">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-6 border-b border-slate-200 bg-white/95 px-6 py-3.5 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setSection('overview')}
          className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          DiaCare Clinic
        </button>

        <nav className="flex items-center gap-5 text-xs font-medium text-slate-600 overflow-x-auto">
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'appointments', label: 'Appointments' },
              { id: 'records', label: 'Medical Records' },
              { id: 'learning', label: 'E-Books & Courses' },
              { id: 'profile', label: 'Profile & Security' },
            ] as const
          ).map((nav) => (
            <button
              key={nav.id}
              type="button"
              onClick={() => setSection(nav.id)}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                section === nav.id
                  ? 'border-b-2 border-teal-700 font-semibold text-slate-900'
                  : 'hover:text-slate-900'
              }`}
            >
              {nav.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSection('profile')}
            className="hidden sm:inline font-mono text-xs text-teal-700 hover:underline tabular-nums"
          >
            {activePatient.id}
          </button>
          <button
            type="button"
            onClick={logoutPatient}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </header>

      {section === 'overview' && (
        <div className="px-6 py-6 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <div className="text-xs font-medium text-teal-700">
                  Signed in as {activePatient.name} · {activePatient.id}
                </div>
                <h1 className="mt-2 font-display text-2xl xl:text-3xl font-bold tracking-tight text-slate-900 text-balance leading-tight">
                  Coordinated consultations, clinic lab testing, and longitudinal glucose records.
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 max-w-xl">
                  Request consultations or blood tests, review prescriptions in structured table or photo view, bookmark e-books, and resume video courses seamlessly across mobile and web.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSection('appointments')}
                  className="rounded-lg bg-teal-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  Book Consultation / Blood Test
                </button>
                <button
                  type="button"
                  onClick={() => setSection('records')}
                  className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Open Medical Records
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[220px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                <img
                  src={CLINIC_HERO_IMAGE}
                  alt="DiaCare Clinic lounge and patient consultation room"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-200 pt-6">
            <div className="rounded-xl border border-slate-200 p-4 space-y-2">
              <Stethoscope className="h-5 w-5 text-teal-700" />
              <h3 className="text-sm font-semibold text-slate-900">Doctor Consultation</h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Book specialist endocrinology visits and view signed care plans & next review dates.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 space-y-2">
              <FlaskConical className="h-5 w-5 text-teal-700" />
              <h3 className="text-sm font-semibold text-slate-900">Clinic Lab Blood Tests</h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Track sample stages live from Scheduled to Sample Collected, Report Ready, and Collected.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 space-y-2">
              <FileText className="h-5 w-5 text-teal-700" />
              <h3 className="text-sm font-semibold text-slate-900">Photo & Table Records</h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Save photos of reports & prescriptions and view medicine dosage schedules in table format.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 border-t border-slate-200 pt-6">
            <div>
              <h2 className="text-sm font-bold text-slate-900">DiaCare Specialists</h2>
              <div className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200">
                {doctors.map((d) => (
                  <div key={d.id} className="flex items-center justify-between p-3.5">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{d.name}</div>
                      <div className="text-xs text-slate-500">
                        {d.specialty} · {d.qualification}
                      </div>
                    </div>
                    <span className={`text-xs font-medium ${d.onLeave ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {d.onLeave ? 'On Leave' : 'Available'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">Recent Notifications</h2>
                <Bell className="h-4 w-4 text-slate-400" />
              </div>
              <div className="mt-3 space-y-2">
                {patientNotifs.slice(0, 3).map((n) => (
                  <div key={n.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-xs font-semibold text-slate-900">{n.title}</div>
                    <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {section === 'appointments' && (
        <div className="px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createAppointmentRequest({
                purpose,
                clinicId,
                requestedDate,
                requestedSlot,
                notes,
                testTiming: purpose === 'BLOOD_TEST' ? testTiming : undefined,
                testName: purpose === 'BLOOD_TEST' ? testName : undefined,
              });
              setNotes('');
            }}
            className="lg:col-span-5 rounded-xl border border-slate-200 p-5 space-y-4 self-start"
          >
            <h2 className="text-base font-bold text-slate-900">Request Appointment</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Purpose</label>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value as AppointmentPurpose)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                <option value="CONSULTATION">Doctor Consultation</option>
                <option value="BLOOD_TEST">Blood Test at Clinic Lab</option>
                <option value="EXISTING_REPORT_REVIEW">Show an Existing Lab Report</option>
              </select>
            </div>
            {purpose === 'BLOOD_TEST' && (
              <div className="space-y-3 rounded-lg bg-slate-50 p-3 border border-slate-200">
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { val: 'FASTING', label: 'Fasting' },
                      { val: 'POST_MEAL_PP', label: 'Post-meal (PP)' },
                      { val: 'OTHER', label: 'Other' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.val}
                      type="button"
                      onClick={() => setTestTiming(t.val)}
                      className={`rounded-lg border py-1.5 text-[11px] font-semibold ${
                        testTiming === t.val
                          ? 'border-teal-700 bg-teal-700 text-white'
                          : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <select
                value={clinicId}
                onChange={(e) => setClinicId(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
              >
                {clinics.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name.split(' — ')[0]}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={requestedDate}
                onChange={(e) => setRequestedDate(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-2 font-mono text-xs"
              />
            </div>
            <select
              value={requestedSlot}
              onChange={(e) => setRequestedSlot(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs"
            >
              {slots.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-teal-700 py-2.5 text-xs font-semibold text-white"
            >
              Submit Request
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              My Appointments ({patientAppointments.length})
            </h2>
            {patientAppointments.map((apt) => (
              <div key={apt.id} className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-semibold ${getStatusTextClass(apt.status)}`}>
                    {formatStatusLabel(apt.status)}
                  </span>
                  <span className="font-mono text-slate-500">{apt.ticketCode || apt.id}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {formatPurpose(apt.purpose)}
                    </div>
                    {apt.labBooking && (
                      <div className="text-xs text-slate-600">
                        {apt.labBooking.testName} · {formatTiming(apt.labBooking.testTiming)}
                        {apt.labBooking.sampleStatus &&
                          ` · Sample: ${formatSampleStatus(apt.labBooking.sampleStatus)}`}
                      </div>
                    )}
                  </div>
                  <div className="font-mono text-xs font-semibold text-slate-800">
                    {apt.confirmedDate || apt.requestedDate} ·{' '}
                    {apt.confirmedSlot || apt.requestedSlot}
                  </div>
                </div>
                {apt.status === 'RESCHEDULE_PROPOSED' && apt.rescheduleProposal && (
                  <div className="rounded-lg bg-amber-50 p-3 text-xs space-y-2">
                    <div className="font-semibold text-amber-900">
                      Proposed: {apt.rescheduleProposal.proposedDate} at{' '}
                      {apt.rescheduleProposal.proposedSlot}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          patientRespondReschedule({ appointmentId: apt.id, action: 'accept' })
                        }
                        className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          patientRespondReschedule({ appointmentId: apt.id, action: 'decline' })
                        }
                        className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                )}
                {(apt.status === 'CONFIRMED' || apt.status === 'COMPLETED') && (
                  <button
                    type="button"
                    onClick={() => setSelectedTicket(selectedTicket?.id === apt.id ? null : apt)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700"
                  >
                    <Ticket className="h-3.5 w-3.5" />
                    Ticket & Prep Instructions
                  </button>
                )}
                {selectedTicket?.id === apt.id && apt.labBooking?.preparationInstructions && (
                  <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-3 text-xs text-teal-900">
                    {apt.labBooking.preparationInstructions}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'records' && (
        <div className="px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!docTitle.trim()) return;
              uploadMedicalDocument({
                patientId: activePatient.id,
                uploadedBy: `${activePatient.name} (Patient Web)`,
                category: docCategory,
                title: docTitle,
                fileName: docFileName,
                documentDate: docDate,
                summary: docSummary || 'Photo uploaded by patient',
                imageDataUrl: docImageDataUrl,
              });
              setDocTitle('');
              setDocSummary('');
              setDocImageDataUrl(undefined);
            }}
            className="lg:col-span-4 rounded-xl border border-slate-200 p-4 space-y-3 self-start"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Camera className="h-4 w-4 text-teal-700" />
              Save Report / Prescription Photo
            </div>
            <select
              value={docCategory}
              onChange={(e) => setDocCategory(e.target.value as DocumentCategory)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              <option value="Lab Report">Lab Report</option>
              <option value="Prescription">Prescription</option>
              <option value="Scan">Scan</option>
              <option value="PDF">PDF</option>
            </select>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handleFilePick}
              className="w-full text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-teal-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-teal-800"
            />
            <input
              type="text"
              required
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="Document Title"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="date"
              value={docDate}
              onChange={(e) => setDocDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
            />
            <input
              type="text"
              value={docSummary}
              onChange={(e) => setDocSummary(e.target.value)}
              placeholder="Notes / summary"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-teal-700 py-2 text-xs font-semibold text-white"
            >
              Save to Medical Records
            </button>
          </form>

          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'ALL', label: 'All' },
                    { id: 'Lab Report', label: 'Reports Only' },
                    { id: 'Prescription', label: 'Prescriptions Only' },
                    { id: 'Scan', label: 'Scans / PDF' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setDocFilter(f.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                      docFilter === f.id
                        ? 'bg-teal-700 text-white'
                        : 'bg-white text-slate-700 border border-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500">Sort by Date:</span>
                <button
                  type="button"
                  onClick={() => setDocSort(docSort === 'newest' ? 'oldest' : 'newest')}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-800"
                >
                  {docSort === 'newest' ? 'Newest First' : 'Oldest First'}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {patientDocs.map((doc) => (
                <div key={doc.id} className="rounded-xl border border-slate-200 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-teal-700">
                      {doc.category} · {doc.verifiedByClinic ? 'Clinic Verified' : 'Patient Saved'}
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums">{doc.documentDate}</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900">{doc.title}</div>
                  <PrescriptionAndReportViewer doc={doc} />
                </div>
              ))}
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Doctor Visit History ({patientConsults.length})
              </h2>
              <div className="mt-2 space-y-3">
                {patientConsults.map((c) => (
                  <div key={c.id} className="rounded-xl border border-slate-200 p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-teal-700">{c.doctorName}</span>
                      <span className="font-mono tabular-nums">{c.visitDate}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">{c.diagnosis}</div>
                    <p className="text-xs text-slate-600">{c.notes}</p>
                    <div className="text-xs text-slate-700">
                      <span className="font-semibold">Prescription:</span> {c.prescription}
                    </div>
                    {c.nextReviewDate && (
                      <div className="font-mono text-xs font-semibold text-teal-700">
                        Next Review Date: {c.nextReviewDate}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {section === 'learning' && (
        <div className="px-6 py-6 space-y-6">
          {/* E-Books Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <BookOpen className="h-4 w-4 text-teal-700" />
                E-Books & My Library
              </div>
              <div className="flex gap-1 rounded-lg bg-slate-100 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setEbookTab('all')}
                  className={`rounded-md px-3 py-1 font-medium ${
                    ebookTab === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  All E-Books
                </button>
                <button
                  type="button"
                  onClick={() => setEbookTab('library')}
                  className={`rounded-md px-3 py-1 font-medium ${
                    ebookTab === 'library' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  My Library
                </button>
              </div>
            </div>

            {readingBook && (
              <div className="rounded-xl border border-teal-200 bg-teal-50/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{readingBook.title}</div>
                    <div className="font-mono text-xs text-slate-500">
                      Page {readerPage} of {readingBook.pagesContent.length}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => saveEbookBookmark(readingBook.id, readerPage)}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900"
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      Bookmark Page {readerPage}
                    </button>
                    <button
                      type="button"
                      onClick={() => setReadingBook(null)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium"
                    >
                      Close Reader
                    </button>
                  </div>
                </div>
                <div className="rounded-lg bg-white border border-slate-200 p-4 text-xs leading-relaxed text-slate-800">
                  {readingBook.pagesContent[readerPage - 1]}
                </div>
                <div className="flex justify-between">
                  <button
                    type="button"
                    disabled={readerPage <= 1}
                    onClick={() => setReaderPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous Page
                  </button>
                  <button
                    type="button"
                    disabled={readerPage >= readingBook.pagesContent.length}
                    onClick={() =>
                      setReaderPage((p) => Math.min(readingBook.pagesContent.length, p + 1))
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
                  >
                    Next Page
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ebooks
                .filter((b) => b.published)
                .filter((b) => {
                  if (ebookTab === 'all') return true;
                  return orders.some(
                    (o) =>
                      o.patientId === activePatient.id &&
                      o.itemType === 'EBOOK' &&
                      o.itemId === b.id
                  );
                })
                .map((book) => {
                  const owned = orders.some(
                    (o) =>
                      o.patientId === activePatient.id &&
                      o.itemType === 'EBOOK' &&
                      o.itemId === book.id
                  );
                  const bm = bookmarks.find(
                    (m) => m.patientId === activePatient.id && m.ebookId === book.id
                  );
                  return (
                    <div
                      key={book.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 space-y-3"
                    >
                      <div className="space-y-1">
                        <div className="text-[11px] text-slate-500">
                          Published {book.publishDate} · {book.pagesContent.length} pages
                        </div>
                        <div className="text-sm font-bold text-slate-900">{book.title}</div>
                        <div className="text-xs text-slate-500">{book.author}</div>
                        <p className="text-xs text-slate-600">{book.summary}</p>
                        {owned && bm && (
                          <div className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800">
                            <Bookmark className="h-3.5 w-3.5" />
                            Bookmarked at Page {bm.page}
                          </div>
                        )}
                      </div>
                      {owned ? (
                        <button
                          type="button"
                          onClick={() => {
                            setReadingBook(book);
                            setReaderPage(bm ? bm.page : 1);
                          }}
                          className="w-full rounded-lg bg-slate-900 py-2 text-xs font-semibold text-white"
                        >
                          {bm ? `Resume Page ${bm.page}` : 'Read in My Library'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => purchaseEbookSimulated(book.id)}
                          className="w-full rounded-lg bg-teal-700 py-2 text-xs font-semibold text-white"
                        >
                          Buy E-Book · ₹{book.priceInr}
                        </button>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Recorded Video Courses */}
          <div className="border-t border-slate-200 pt-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <GraduationCap className="h-4 w-4 text-teal-700" />
                Recorded Video Courses
              </div>
              <div className="flex gap-1 rounded-lg bg-slate-100 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setCourseTab('all')}
                  className={`rounded-md px-3 py-1 font-medium ${
                    courseTab === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  All Courses
                </button>
                <button
                  type="button"
                  onClick={() => setCourseTab('my-courses')}
                  className={`rounded-md px-3 py-1 font-medium ${
                    courseTab === 'my-courses'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  My Courses / My Videos
                </button>
              </div>
            </div>

            {activeCourse && activeLesson && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold text-slate-900">{activeCourse.title}</div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCourse(null);
                      setActiveLesson(null);
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-medium"
                  >
                    Close Player
                  </button>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-7">
                    <InteractiveVideoPlayer
                      lesson={activeLesson}
                      initialSeconds={
                        enrollments.find(
                          (e) =>
                            e.patientId === activePatient.id && e.courseId === activeCourse.id
                        )?.lessonProgressSeconds[activeLesson.id] || 0
                      }
                      onSaveProgress={(sec) =>
                        updateLessonWatchTime(activeCourse.id, activeLesson.id, sec)
                      }
                      onComplete={() => toggleLessonComplete(activeCourse.id, activeLesson.id)}
                    />
                  </div>
                  <div className="lg:col-span-5 space-y-2">
                    {activeCourse.modules
                      .flatMap((m) => m.lessons)
                      .map((les) => {
                        const enr = enrollments.find(
                          (e) =>
                            e.patientId === activePatient.id && e.courseId === activeCourse.id
                        );
                        const sec = enr?.lessonProgressSeconds[les.id] || 0;
                        const done = enr?.completedLessonIds.includes(les.id) ?? false;
                        return (
                          <button
                            key={les.id}
                            type="button"
                            onClick={() => setActiveLesson(les)}
                            className={`flex w-full items-center justify-between rounded-lg border p-2.5 text-left text-xs ${
                              activeLesson.id === les.id
                                ? 'border-teal-700 bg-teal-50/70 font-semibold'
                                : 'border-slate-200 bg-white'
                            }`}
                          >
                            <span>{les.title}</span>
                            <span className="font-mono text-[11px] text-teal-700">
                              {done ? (
                                <Check className="h-3.5 w-3.5 text-emerald-700" />
                              ) : sec > 0 ? (
                                formatSecondsToMMSS(sec)
                              ) : (
                                `${les.durationMinutes}m`
                              )}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {courses
                .filter((c) => c.published)
                .filter((c) => {
                  if (courseTab === 'all') return true;
                  return enrollments.some(
                    (e) => e.patientId === activePatient.id && e.courseId === c.id
                  );
                })
                .map((course) => {
                  const enr = enrollments.find(
                    (e) => e.patientId === activePatient.id && e.courseId === course.id
                  );
                  const firstLes = course.modules[0]?.lessons[0];
                  const resumeLes =
                    course.modules.flatMap((m) => m.lessons).find((l) => l.id === enr?.lastLessonId) ||
                    firstLes;
                  const savedSec = resumeLes ? enr?.lessonProgressSeconds[resumeLes.id] || 0 : 0;

                  return (
                    <div
                      key={course.id}
                      className="rounded-xl border border-slate-200 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>{course.instructor}</span>
                        <span className="font-mono">
                          {course.totalMinutes} mins · {course.uploadedDate}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-slate-900">{course.title}</div>
                      <p className="text-xs text-slate-600">{course.description}</p>
                      {enr ? (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveCourse(course);
                            setActiveLesson(resumeLes || null);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                        >
                          <Play className="h-3.5 w-3.5" />
                          {savedSec > 0
                            ? `Resume Watching (${formatSecondsToMMSS(savedSec)})`
                            : 'Start Watch'}
                        </button>
                      ) : course.isFree ? (
                        <button
                          type="button"
                          onClick={() => {
                            enrollFreeCourse(course.id);
                            setCourseTab('my-courses');
                          }}
                          className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white"
                        >
                          Enrol Free
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            purchasePaidCourseSimulated(course.id);
                            setCourseTab('my-courses');
                          }}
                          className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white"
                        >
                          Buy Video Course · ₹{course.priceInr}
                        </button>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {section === 'profile' && (
        <div className="px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <User className="h-4 w-4 text-teal-700" />
              Patient Profile
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-slate-500">Full Name</div>
                <div className="font-semibold text-slate-900">{activePatient.name}</div>
              </div>
              <div>
                <div className="text-slate-500">Patient ID</div>
                <div className="font-mono font-semibold text-teal-700">{activePatient.id}</div>
              </div>
              <div>
                <div className="text-slate-500">Phone</div>
                <div className="font-mono text-slate-900">{activePatient.phone}</div>
              </div>
              <div>
                <div className="text-slate-500">Date of Birth</div>
                <div className="font-mono text-slate-900">{activePatient.dob}</div>
              </div>
              <div>
                <div className="text-slate-500">Blood Group</div>
                <div className="font-semibold text-slate-900">{activePatient.bloodGroup}</div>
              </div>
              <div>
                <div className="text-slate-500">Next Review Date</div>
                <div className="font-mono font-semibold text-teal-700">
                  {activePatient.nextReviewDate || 'Not scheduled'}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-3 space-y-2 text-xs">
              <label className="flex items-center justify-between">
                <span>Share records with assigned DiaCare doctors</span>
                <input
                  type="checkbox"
                  checked={activePatient.consentShareWithDoctors}
                  onChange={(e) =>
                    updatePatientConsent(activePatient.id, {
                      consentShareWithDoctors: e.target.checked,
                    })
                  }
                  className="accent-teal-700"
                />
              </label>
              <label className="flex items-center justify-between">
                <span>Lab preparation & report alerts</span>
                <input
                  type="checkbox"
                  checked={activePatient.consentLabNotifications}
                  onChange={(e) =>
                    updatePatientConsent(activePatient.id, {
                      consentLabNotifications: e.target.checked,
                    })
                  }
                  className="accent-teal-700"
                />
              </label>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = changePatientPassword(currPass, newPass);
              if (!res.ok) setPassMsg({ ok: false, text: res.error || 'Failed' });
              else {
                setPassMsg({
                  ok: true,
                  text: 'Password updated and synced with Super Admin. Use this password on next login.',
                });
                setCurrPass('');
                setNewPass('');
              }
            }}
            className="lg:col-span-6 rounded-xl border border-slate-200 p-5 space-y-3 self-start"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <KeyRound className="h-4 w-4 text-teal-700" />
              Update Password (Synced with Super Admin)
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
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-slate-900 py-2 text-xs font-semibold text-white"
              >
                Update Password
              </button>
              <button
                type="button"
                onClick={logoutPatient}
                className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700"
              >
                Logout
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
