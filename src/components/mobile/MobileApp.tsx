import React, { useState } from 'react';
import {
  Bell,
  Bookmark,
  BookOpen,
  Calendar,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  FlaskConical,
  GraduationCap,
  Home,
  KeyRound,
  LogOut,
  Play,
  Plus,
  ShieldCheck,
  Stethoscope,
  Ticket,
  User,
  X,
} from 'lucide-react';
import { useDiaCare } from '../../context/DiaCareContext';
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
  formatDateTimeShort,
  formatPurpose,
  formatSampleStatus,
  formatSecondsToMMSS,
  formatStatusLabel,
  formatTiming,
  getStatusTextClass,
} from '../../utils/formatters';
import { PrescriptionAndReportViewer } from '../shared/PrescriptionAndReportViewer';
import { InteractiveVideoPlayer } from '../shared/InteractiveVideoPlayer';

type MobileTab = 'home' | 'book' | 'records' | 'learn' | 'profile';

export function MobileApp() {
  const {
    clinics,
    doctors,
    patients,
    activePatient,
    isPatientAuthenticated,
    labTemplates,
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
    markPatientNotificationsRead,
  } = useDiaCare();

  const [activeTab, setActiveTab] = useState<MobileTab>('home');
  const [showNotifications, setShowNotifications] = useState(false);

  // Patient Login state (Patient ID + Password)
  const [loginId, setLoginId] = useState('DC-2026-0418');
  const [loginPass, setLoginPass] = useState('patient123');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Change Password state
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passFeedback, setPassFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Booking form state
  const [bookSubTab, setBookSubTab] = useState<'request' | 'list'>('request');
  const [purpose, setPurpose] = useState<AppointmentPurpose>('CONSULTATION');
  const [clinicId, setClinicId] = useState(activePatient.clinicId);
  const [testTiming, setTestTiming] = useState<TestTiming>('FASTING');
  const [testName, setTestName] = useState('Fasting Blood Sugar (FBS)');
  const [requestedDate, setRequestedDate] = useState('2026-12-04');
  const [requestedSlot, setRequestedSlot] = useState('07:00 AM');
  const [notes, setNotes] = useState('');
  const [bookingFeedback, setBookingFeedback] = useState<string | null>(null);

  // Ticket & Reschedule modal state
  const [ticketModalApt, setTicketModalApt] = useState<Appointment | null>(null);
  const [rescheduleModalApt, setRescheduleModalApt] = useState<Appointment | null>(null);
  const [altDate, setAltDate] = useState('2026-12-05');
  const [altSlot, setAltSlot] = useState('09:30 AM');
  const [altNote, setAltNote] = useState('');

  // Records filter/sort & upload state
  const [recordsSubTab, setRecordsSubTab] = useState<'docs' | 'visits'>('docs');
  const [docFilter, setDocFilter] = useState<'ALL' | 'Lab Report' | 'Prescription' | 'Scan'>('ALL');
  const [docSort, setDocSort] = useState<'newest' | 'oldest'>('newest');
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [docCategory, setDocCategory] = useState<DocumentCategory>('Lab Report');
  const [docTitle, setDocTitle] = useState('');
  const [docFileName, setDocFileName] = useState('captured_report.jpg');
  const [docDate, setDocDate] = useState('2026-11-29');
  const [docSummary, setDocSummary] = useState('');
  const [docImageDataUrl, setDocImageDataUrl] = useState<string | undefined>(undefined);
  const [expandedDocId, setExpandedDocId] = useState<string | null>(null);

  // Learn state (E-Books + My Library + Bookmark, Courses + My Courses + Video Player)
  const [learnSubTab, setLearnSubTab] = useState<'ebooks' | 'courses'>('ebooks');
  const [ebookShelf, setEbookShelf] = useState<'catalogue' | 'library'>('catalogue');
  const [courseShelf, setCourseShelf] = useState<'catalogue' | 'my-courses'>('catalogue');
  const [checkoutBook, setCheckoutBook] = useState<Ebook | null>(null);
  const [readingBook, setReadingBook] = useState<Ebook | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [checkoutCourse, setCheckoutCourse] = useState<Course | null>(null);
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [playingLesson, setPlayingLesson] = useState<CourseLesson | null>(null);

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

  const patientConsultations = consultations.filter((c) => c.patientId === activePatient.id);
  const patientNotifs = notifications.filter(
    (n) => n.recipientRole === 'patient' && n.patientId === activePatient.id
  );
  const unreadCount = patientNotifs.filter((n) => !n.read).length;

  const hasPhotoReminder = patientNotifs.some((n) => n.category === 'reminder' && !n.read);

  const selectedClinic = clinics.find((c) => c.id === clinicId) || clinics[0];
  const availableSlots =
    purpose === 'BLOOD_TEST'
      ? [...selectedClinic.earlyMorningSlots, ...selectedClinic.standardSlots.slice(0, 3)]
      : selectedClinic.standardSlots;

  const pendingReschedules = patientAppointments.filter(
    (a) => a.status === 'RESCHEDULE_PROPOSED'
  );
  const latestConfirmed = patientAppointments.find((a) => a.status === 'CONFIRMED');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginPatient(loginId, loginPass);
    if (!res.ok) {
      setLoginError(res.error || 'Invalid credentials.');
    } else {
      setLoginError(null);
      setActiveTab('home');
    }
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    const res = changePatientPassword(currPass, newPass);
    if (!res.ok) {
      setPassFeedback({ ok: false, text: res.error || 'Could not update password.' });
    } else {
      setPassFeedback({
        ok: true,
        text: 'Password updated and synced with Super Admin. Use the new password on next login.',
      });
      setCurrPass('');
      setNewPass('');
    }
  };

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

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim()) return;
    uploadMedicalDocument({
      patientId: activePatient.id,
      uploadedBy: `${activePatient.name} (Patient Photo)`,
      category: docCategory,
      title: docTitle,
      fileName: docFileName,
      documentDate: docDate,
      summary: docSummary || 'Photo captured and saved by patient',
      imageDataUrl: docImageDataUrl,
    });
    setDocTitle('');
    setDocSummary('');
    setDocImageDataUrl(undefined);
    setShowUploadForm(false);
  };

  const openBookReader = (book: Ebook) => {
    const bm = bookmarks.find(
      (b) => b.patientId === activePatient.id && b.ebookId === book.id
    );
    setReadingBook(book);
    setCurrentPage(bm ? bm.page : 1);
  };

  const openCoursePlayer = (course: Course) => {
    const enr = enrollments.find(
      (e) => e.patientId === activePatient.id && e.courseId === course.id
    );
    const allLessons = course.modules.flatMap((m) => m.lessons);
    const resumeLesson =
      allLessons.find((l) => l.id === enr?.lastLessonId) || allLessons[0] || null;
    setActiveCourse(course);
    setPlayingLesson(resumeLesson);
  };

  if (!isPatientAuthenticated) {
    return (
      <div className="flex flex-1 flex-col overflow-y-auto bg-white px-5 py-6 device-scroll">
        <div className="mb-5">
          <div className="text-xs font-semibold text-teal-700">DiaCare Clinic · Patient Portal</div>
          <h2 className="mt-1 text-xl font-bold text-slate-900">Patient Sign In</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Sign in with the Patient ID and Password issued by Clinic Admin.
          </p>
        </div>

        <form onSubmit={handleLoginSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Patient ID</label>
            <input
              type="text"
              required
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="DC-2026-0418"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-mono text-sm uppercase focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Password</label>
            <input
              type="password"
              required
              value={loginPass}
              onChange={(e) => setLoginPass(e.target.value)}
              placeholder="Enter password"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          {loginError && (
            <div className="rounded-xl bg-rose-50 p-2.5 text-xs text-rose-700">{loginError}</div>
          )}

          <button
            type="submit"
            className="min-h-[46px] w-full rounded-xl bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
          >
            Sign In
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
          <div className="text-[11px] font-semibold text-slate-700">
            Admin-Registered Patients (Quick Fill)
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
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs hover:border-teal-600"
            >
              <span className="font-semibold text-slate-900">{p.name}</span>
              <span className="font-mono text-[11px] text-teal-700">{p.id}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden bg-slate-50">
      {/* Compact Sticky Top App Bar (52px) */}
      <div className="sticky top-0 z-20 flex h-[52px] shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md">
        <div className="min-w-0">
          <div className="text-sm font-bold tracking-tight text-slate-900 truncate">
            DiaCare Clinic
          </div>
          <div className="font-mono text-[11px] text-teal-700 tabular-nums truncate">
            {activePatient.id} · {activePatient.name.split(' ')[0]}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setShowNotifications(true);
              markPatientNotificationsRead();
            }}
            aria-label="Open notifications"
            className="relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-teal-700 px-1 font-mono text-[10px] font-semibold text-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Main Scrollable Viewport */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 device-scroll">
        {activeTab === 'home' && (
          <>
            {/* Patient ID Summary Card */}
            <div className="rounded-2xl bg-slate-900 p-4 text-white">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] text-slate-400">Digital Patient ID</div>
                  <div className="mt-0.5 font-mono text-lg font-semibold tracking-tight tabular-nums">
                    {activePatient.id}
                  </div>
                </div>
                <span className="text-[11px] font-medium text-teal-300">
                  {activePatient.bloodGroup}
                </span>
              </div>
              <div className="mt-3 text-sm font-medium text-white">{activePatient.name}</div>
              <div className="mt-0.5 text-xs text-slate-300">{activePatient.diabetesType}</div>
              {activePatient.nextReviewDate && (
                <div className="mt-2 border-t border-slate-800 pt-2 text-[11px] text-teal-300 font-mono">
                  Next Doctor Review: {activePatient.nextReviewDate}
                </div>
              )}
            </div>

            {/* Photo Backup Reminder */}
            {hasPhotoReminder && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 space-y-2">
                <div className="text-xs font-bold text-amber-900">
                  Photo Backup Reminder
                </div>
                <p className="text-[11px] leading-relaxed text-amber-800">
                  Please capture and save a photo of your latest prescription or lab report in Medical Records so your history stays complete.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('records');
                    setRecordsSubTab('docs');
                    setShowUploadForm(true);
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-amber-900 px-3 text-[11px] font-semibold text-white"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Capture / Upload Photo Now
                </button>
              </div>
            )}

            {/* Quick Thumb Actions */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('book');
                  setBookSubTab('request');
                }}
                className="flex min-h-[56px] flex-col items-start justify-center rounded-2xl border border-slate-200 bg-white p-3 text-left hover:border-teal-600 transition-colors"
              >
                <Calendar className="h-4 w-4 text-teal-700" />
                <span className="mt-1.5 text-xs font-semibold text-slate-900">
                  Request Visit
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('records');
                  setRecordsSubTab('docs');
                  setShowUploadForm(true);
                }}
                className="flex min-h-[56px] flex-col items-start justify-center rounded-2xl border border-slate-200 bg-white p-3 text-left hover:border-teal-600 transition-colors"
              >
                <Camera className="h-4 w-4 text-teal-700" />
                <span className="mt-1.5 text-xs font-semibold text-slate-900">
                  Save Report Photo
                </span>
              </button>
            </div>

            {/* Pending Reschedule Alert */}
            {pendingReschedules.map((apt) => (
              <div
                key={apt.id}
                className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5"
              >
                <div className="text-xs font-semibold text-amber-900">
                  Reschedule Action Needed · {formatPurpose(apt.purpose)}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-amber-800">
                  Proposed:{' '}
                  <span className="font-mono font-semibold">{apt.rescheduleProposal?.proposedDate}</span> at{' '}
                  <span className="font-mono font-semibold">{apt.rescheduleProposal?.proposedSlot}</span>
                </p>
                <p className="mt-1 text-[11px] text-amber-700">{apt.rescheduleProposal?.reason}</p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      patientRespondReschedule({ appointmentId: apt.id, action: 'accept' })
                    }
                    className="min-h-[40px] flex-1 rounded-xl bg-teal-700 px-3 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
                  >
                    Accept Slot
                  </button>
                  <button
                    type="button"
                    onClick={() => setRescheduleModalApt(apt)}
                    className="min-h-[40px] flex-1 rounded-xl border border-amber-300 bg-white px-3 text-xs font-semibold text-amber-900 hover:bg-amber-100/60 transition-colors"
                  >
                    Another Time
                  </button>
                </div>
              </div>
            ))}

            {/* Confirmed Appointment Ticket */}
            {latestConfirmed && (
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900">Confirmed Ticket</span>
                  <span className="font-mono text-xs font-semibold text-teal-700">
                    {latestConfirmed.ticketCode}
                  </span>
                </div>
                <div className="mt-1.5 text-sm font-semibold text-slate-900">
                  {latestConfirmed.purpose === 'BLOOD_TEST'
                    ? latestConfirmed.labBooking?.testName
                    : formatPurpose(latestConfirmed.purpose)}
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                  <span>{latestConfirmed.confirmedDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{latestConfirmed.confirmedSlot}</span>
                </div>
                {latestConfirmed.labBooking?.sampleStatus && (
                  <div className="mt-2 text-xs font-medium text-teal-700">
                    Lab Status: {formatSampleStatus(latestConfirmed.labBooking.sampleStatus)}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setTicketModalApt(latestConfirmed)}
                  className="mt-3 flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-slate-100 text-xs font-semibold text-slate-800 hover:bg-slate-200 transition-colors"
                >
                  <Ticket className="h-3.5 w-3.5" />
                  View Ticket & Prep Instructions
                </button>
              </div>
            )}
          </>
        )}

        {activeTab === 'book' && (
          <>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-200/70 p-1">
              <button
                type="button"
                onClick={() => setBookSubTab('request')}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                  bookSubTab === 'request' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                New Request
              </button>
              <button
                type="button"
                onClick={() => setBookSubTab('list')}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                  bookSubTab === 'list' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                My Appointments ({patientAppointments.length})
              </button>
            </div>

            {bookSubTab === 'request' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const res = createAppointmentRequest({
                    purpose,
                    clinicId,
                    requestedDate,
                    requestedSlot,
                    notes,
                    testTiming: purpose === 'BLOOD_TEST' ? testTiming : undefined,
                    testName: purpose === 'BLOOD_TEST' ? testName : undefined,
                  });
                  if (res.ok) {
                    setNotes('');
                    setBookingFeedback('Request sent to Clinic Admin for slot verification.');
                    setBookSubTab('list');
                  }
                }}
                className="space-y-3.5"
              >
                <div className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-800">
                      1. Appointment Purpose
                    </label>
                    <div className="mt-2 space-y-2">
                      {(
                        [
                          {
                            val: 'CONSULTATION',
                            title: 'Doctor Consultation',
                            desc: 'Meet a doctor for consultation or follow-up',
                            Icon: Stethoscope,
                          },
                          {
                            val: 'BLOOD_TEST',
                            title: 'Blood Test at Clinic Lab',
                            desc: 'Clinic laboratory collects a blood sample',
                            Icon: FlaskConical,
                          },
                          {
                            val: 'EXISTING_REPORT_REVIEW',
                            title: 'Show an Existing Lab Report',
                            desc: 'Doctor reviews a report you already have',
                            Icon: FileText,
                          },
                        ] as const
                      ).map(({ val, title, desc, Icon }) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => {
                            setPurpose(val);
                            setRequestedSlot(
                              val === 'BLOOD_TEST'
                                ? selectedClinic.earlyMorningSlots[0] || '06:30 AM'
                                : selectedClinic.standardSlots[0] || '09:30 AM'
                            );
                          }}
                          className={`flex min-h-[52px] w-full items-start gap-3 rounded-xl border p-2.5 text-left transition-colors ${
                            purpose === val
                              ? 'border-teal-700 bg-teal-50/50'
                              : 'border-slate-200 bg-white'
                          }`}
                        >
                          <Icon
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              purpose === val ? 'text-teal-700' : 'text-slate-400'
                            }`}
                          />
                          <div>
                            <div className="text-xs font-semibold text-slate-900">{title}</div>
                            <div className="text-[11px] text-slate-500">{desc}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {purpose === 'BLOOD_TEST' && (
                    <div className="space-y-3 border-t border-slate-100 pt-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-800">
                          Blood-Test Category / Timing
                        </label>
                        <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                          {(
                            [
                              { val: 'FASTING', label: 'Fasting' },
                              { val: 'POST_MEAL_PP', label: 'Post-meal (PP)' },
                              { val: 'OTHER', label: 'Other / Advised' },
                            ] as const
                          ).map((item) => (
                            <button
                              key={item.val}
                              type="button"
                              onClick={() => setTestTiming(item.val)}
                              className={`min-h-[40px] rounded-xl border px-2 text-[11px] font-semibold transition-colors ${
                                testTiming === item.val
                                  ? 'border-teal-700 bg-teal-700 text-white'
                                  : 'border-slate-200 bg-white text-slate-700'
                              }`}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-800">
                          Test Name (if known)
                        </label>
                        <input
                          type="text"
                          value={testName}
                          onChange={(e) => setTestName(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                        />
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {labTemplates.map((tpl) => (
                            <button
                              key={tpl.id}
                              type="button"
                              onClick={() => {
                                setTestName(tpl.name);
                                setTestTiming(tpl.timing);
                              }}
                              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700 hover:border-teal-600"
                            >
                              {tpl.name.split(' (')[0]}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2.5 border-t border-slate-100 pt-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-800">Clinic Branch</label>
                      <select
                        value={clinicId}
                        onChange={(e) => setClinicId(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                      >
                        {clinics.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-800">Preferred Date</label>
                      <input
                        type="date"
                        value={requestedDate}
                        onChange={(e) => setRequestedDate(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-800">Preferred Slot</label>
                      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                        {availableSlots.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setRequestedSlot(slot)}
                            className={`min-h-[40px] rounded-xl border font-mono text-[11px] font-medium tabular-nums ${
                              requestedSlot === slot
                                ? 'border-teal-700 bg-teal-50 text-teal-800 font-semibold'
                                : 'border-slate-200 bg-white text-slate-700'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-800">Notes</label>
                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="min-h-[48px] w-full rounded-xl bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  Submit Appointment Request
                </button>
              </form>
            ) : (
              <div className="space-y-3">
                {bookingFeedback && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                    {bookingFeedback}
                  </div>
                )}
                {patientAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-semibold ${getStatusTextClass(apt.status)}`}>
                        {formatStatusLabel(apt.status)}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {apt.ticketCode || apt.id}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">
                      {formatPurpose(apt.purpose)}
                    </div>
                    {apt.labBooking && (
                      <div className="text-xs text-slate-600">
                        {apt.labBooking.testName} · {formatTiming(apt.labBooking.testTiming)}
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>
                        {apt.confirmedDate || apt.requestedDate} ·{' '}
                        {apt.confirmedSlot || apt.requestedSlot}
                      </span>
                    </div>
                    {apt.labBooking?.sampleStatus && apt.status === 'CONFIRMED' && (
                      <div className="text-xs font-semibold text-teal-700">
                        Sample Stage: {formatSampleStatus(apt.labBooking.sampleStatus)}
                      </div>
                    )}
                    {apt.status === 'RESCHEDULE_PROPOSED' && apt.rescheduleProposal && (
                      <div className="rounded-xl bg-amber-50 p-2.5 text-xs space-y-2">
                        <div className="font-semibold text-amber-900">
                          Proposed: {apt.rescheduleProposal.proposedDate} at{' '}
                          {apt.rescheduleProposal.proposedSlot}
                        </div>
                        <div className="text-amber-800">{apt.rescheduleProposal.reason}</div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              patientRespondReschedule({ appointmentId: apt.id, action: 'accept' })
                            }
                            className="min-h-[38px] flex-1 rounded-lg bg-teal-700 text-xs font-semibold text-white"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => setRescheduleModalApt(apt)}
                            className="min-h-[38px] flex-1 rounded-lg border border-amber-300 bg-white text-xs font-semibold text-amber-900"
                          >
                            Request Other
                          </button>
                        </div>
                      </div>
                    )}
                    {(apt.status === 'CONFIRMED' || apt.status === 'COMPLETED') && (
                      <button
                        type="button"
                        onClick={() => setTicketModalApt(apt)}
                        className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800"
                      >
                        <Ticket className="h-3.5 w-3.5" />
                        Open Ticket & Instructions
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'records' && (
          <>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-200/70 p-1">
              <button
                type="button"
                onClick={() => setRecordsSubTab('docs')}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                  recordsSubTab === 'docs' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Reports & Rx ({patientDocs.length})
              </button>
              <button
                type="button"
                onClick={() => setRecordsSubTab('visits')}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                  recordsSubTab === 'visits' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Visit History ({patientConsultations.length})
              </button>
            </div>

            {recordsSubTab === 'docs' ? (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setShowUploadForm((v) => !v)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  <Plus className="h-4 w-4" />
                  {showUploadForm ? 'Close Photo Capture' : 'Capture / Upload Prescription or Lab Photo'}
                </button>

                {showUploadForm && (
                  <form
                    onSubmit={handleUploadSubmit}
                    className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2.5"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-slate-800">Category</label>
                      <div className="mt-1 grid grid-cols-2 gap-1.5">
                        {(['Prescription', 'Lab Report', 'Scan', 'PDF'] as DocumentCategory[]).map(
                          (cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setDocCategory(cat)}
                              className={`min-h-[36px] rounded-lg border text-xs font-medium ${
                                docCategory === cat
                                  ? 'border-teal-700 bg-teal-50 text-teal-800'
                                  : 'border-slate-200 text-slate-600'
                              }`}
                            >
                              {cat}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-800">
                        Attach Photo / File
                      </label>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        capture="environment"
                        onChange={handleFilePick}
                        className="mt-1 w-full text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-teal-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-teal-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-800">Title</label>
                      <input
                        type="text"
                        required
                        value={docTitle}
                        onChange={(e) => setDocTitle(e.target.value)}
                        placeholder="e.g. Lab Report Photo Nov 29"
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-800">Date</label>
                        <input
                          type="date"
                          value={docDate}
                          onChange={(e) => setDocDate(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 font-mono text-[11px]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-800">Summary</label>
                        <input
                          type="text"
                          value={docSummary}
                          onChange={(e) => setDocSummary(e.target.value)}
                          placeholder="Key values"
                          className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="min-h-[42px] w-full rounded-xl bg-slate-900 text-xs font-semibold text-white"
                    >
                      Save Photo to Medical Records
                    </button>
                  </form>
                )}

                {/* Filter & Date Sorting Bar */}
                <div className="rounded-2xl border border-slate-200 bg-white p-2.5 space-y-2">
                  <div className="flex items-center gap-1 overflow-x-auto">
                    {(
                      [
                        { id: 'ALL', label: 'All' },
                        { id: 'Lab Report', label: 'Lab Reports' },
                        { id: 'Prescription', label: 'Prescriptions' },
                        { id: 'Scan', label: 'Scans/PDF' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setDocFilter(f.id)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${
                          docFilter === f.id
                            ? 'bg-teal-700 text-white'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Sort by Date</span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setDocSort('newest')}
                        className={`rounded px-2 py-0.5 font-medium ${
                          docSort === 'newest' ? 'bg-slate-900 text-white' : 'bg-slate-100'
                        }`}
                      >
                        Newest
                      </button>
                      <button
                        type="button"
                        onClick={() => setDocSort('oldest')}
                        className={`rounded px-2 py-0.5 font-medium ${
                          docSort === 'oldest' ? 'bg-slate-900 text-white' : 'bg-slate-100'
                        }`}
                      >
                        Oldest
                      </button>
                    </div>
                  </div>
                </div>

                {patientDocs.map((doc) => {
                  const isOpen = expandedDocId === doc.id;
                  return (
                    <div
                      key={doc.id}
                      className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="font-semibold text-teal-700">{doc.category}</span>
                        <span className="font-mono tabular-nums">{doc.documentDate}</span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900">{doc.title}</div>
                      <div className="text-xs text-slate-600">{doc.summary}</div>
                      <button
                        type="button"
                        onClick={() => setExpandedDocId(isOpen ? null : doc.id)}
                        className="text-xs font-semibold text-teal-700 hover:underline"
                      >
                        {isOpen ? 'Hide Viewer' : 'Open Image / Table View'}
                      </button>
                      {isOpen && <PrescriptionAndReportViewer doc={doc} compact />}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3">
                {patientConsultations.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-teal-700">{c.doctorName}</span>
                      <span className="font-mono tabular-nums">{c.visitDate}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">{c.diagnosis}</div>
                    <div className="text-xs text-slate-600 leading-relaxed">{c.notes}</div>
                    {c.prescriptionRows && c.prescriptionRows.length > 0 ? (
                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-left text-[11px]">
                          <thead className="bg-slate-50 text-slate-600">
                            <tr>
                              <th className="px-2 py-1.5">Medicine</th>
                              <th className="px-2 py-1.5">Dose</th>
                              <th className="px-2 py-1.5">Days</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {c.prescriptionRows.map((r, i) => (
                              <tr key={i}>
                                <td className="px-2 py-1.5 font-medium">{r.medicine}</td>
                                <td className="px-2 py-1.5 font-mono">{r.dosage}</td>
                                <td className="px-2 py-1.5 font-mono text-teal-700">{r.duration}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="rounded-xl bg-slate-50 p-2.5 text-xs text-slate-600">
                        {c.prescription}
                      </div>
                    )}
                    {c.nextReviewDate && (
                      <div className="font-mono text-[11px] font-semibold text-teal-700">
                        Next Review: {c.nextReviewDate}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'learn' && (
          <>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-200/70 p-1">
              <button
                type="button"
                onClick={() => setLearnSubTab('ebooks')}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                  learnSubTab === 'ebooks' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                E-Books
              </button>
              <button
                type="button"
                onClick={() => setLearnSubTab('courses')}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                  learnSubTab === 'courses' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Video Courses
              </button>
            </div>

            {learnSubTab === 'ebooks' ? (
              <div className="space-y-3">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEbookShelf('catalogue')}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-semibold ${
                      ebookShelf === 'catalogue'
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    All E-Books
                  </button>
                  <button
                    type="button"
                    onClick={() => setEbookShelf('library')}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-semibold ${
                      ebookShelf === 'library'
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    My Library
                  </button>
                </div>

                {ebooks
                  .filter((b) => b.published)
                  .filter((b) => {
                    if (ebookShelf === 'catalogue') return true;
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
                        className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2.5"
                      >
                        <div className="flex gap-3">
                          {book.coverImage ? (
                            <img
                              src={book.coverImage}
                              alt={book.title}
                              referrerPolicy="no-referrer"
                              className="h-20 w-16 shrink-0 rounded-lg object-cover bg-slate-100"
                            />
                          ) : (
                            <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                              <BookOpen className="h-6 w-6" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold text-slate-900 leading-snug">
                              {book.title}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-500">
                              {book.author} · Published {book.publishDate}
                            </div>
                            <div className="mt-1 font-mono text-xs font-semibold text-teal-700 tabular-nums">
                              {owned ? 'In My Library' : `₹${book.priceInr}`}
                            </div>
                            {owned && bm && (
                              <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-amber-800">
                                <Bookmark className="h-3 w-3" />
                                Bookmarked: Page {bm.page}/{book.pagesContent.length}
                              </div>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{book.summary}</p>
                        {owned ? (
                          <button
                            type="button"
                            onClick={() => openBookReader(book)}
                            className="min-h-[42px] w-full rounded-xl bg-slate-900 text-xs font-semibold text-white"
                          >
                            {bm ? `Resume from Bookmark (Page ${bm.page})` : 'Read in My Library'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setCheckoutBook(book)}
                            className="min-h-[42px] w-full rounded-xl bg-teal-700 text-xs font-semibold text-white"
                          >
                            Buy E-Book · ₹{book.priceInr}
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCourseShelf('catalogue')}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-semibold ${
                      courseShelf === 'catalogue'
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    All Courses
                  </button>
                  <button
                    type="button"
                    onClick={() => setCourseShelf('my-courses')}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-semibold ${
                      courseShelf === 'my-courses'
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    My Courses / Videos
                  </button>
                </div>

                {courses
                  .filter((c) => c.published)
                  .filter((c) => {
                    if (courseShelf === 'catalogue') return true;
                    return enrollments.some(
                      (e) => e.patientId === activePatient.id && e.courseId === c.id
                    );
                  })
                  .map((course) => {
                    const enrollment = enrollments.find(
                      (e) => e.patientId === activePatient.id && e.courseId === course.id
                    );
                    const firstLesson = course.modules[0]?.lessons[0];
                    const resumeLessonId = enrollment?.lastLessonId || firstLesson?.id;
                    const watchedSec = resumeLessonId
                      ? enrollment?.lessonProgressSeconds[resumeLessonId] || 0
                      : 0;

                    return (
                      <div
                        key={course.id}
                        className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                      >
                        {course.thumbnailImage && (
                          <img
                            src={course.thumbnailImage}
                            alt={course.title}
                            referrerPolicy="no-referrer"
                            className="h-32 w-full object-cover bg-slate-100"
                          />
                        )}
                        <div className="p-3.5 space-y-2">
                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span>{course.instructor}</span>
                            <span className="font-mono tabular-nums">
                              {course.totalMinutes} mins · {course.uploadedDate}
                            </span>
                          </div>
                          <div className="text-sm font-semibold text-slate-900">{course.title}</div>
                          <p className="text-xs text-slate-600">{course.description}</p>
                          {enrollment ? (
                            <button
                              type="button"
                              onClick={() => openCoursePlayer(course)}
                              className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 text-xs font-semibold text-white"
                            >
                              <Play className="h-3.5 w-3.5" />
                              {watchedSec > 0
                                ? `Resume Watching (${formatSecondsToMMSS(watchedSec)})`
                                : 'Start Watching'}
                            </button>
                          ) : course.isFree ? (
                            <button
                              type="button"
                              onClick={() => {
                                enrollFreeCourse(course.id);
                                setCourseShelf('my-courses');
                              }}
                              className="min-h-[42px] w-full rounded-xl bg-teal-700 text-xs font-semibold text-white"
                            >
                              Enrol Free · Add to My Courses
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setCheckoutCourse(course)}
                              className="min-h-[42px] w-full rounded-xl bg-teal-700 text-xs font-semibold text-white"
                            >
                              Buy Video Course · ₹{course.priceInr}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </>
        )}

        {activeTab === 'profile' && (
          <div className="space-y-3">
            {/* Profile Details View */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-1.5">
              <div className="text-xs text-slate-500">Patient Profile</div>
              <div className="text-base font-bold text-slate-900">{activePatient.name}</div>
              <div className="font-mono text-xs font-semibold text-teal-700">{activePatient.id}</div>
              <div className="text-xs text-slate-600">
                {activePatient.email} · {activePatient.phone}
              </div>
              <div className="text-xs text-slate-600">
                DOB {activePatient.dob} · Blood Group {activePatient.bloodGroup}
              </div>
              {activePatient.nextReviewDate && (
                <div className="pt-1 font-mono text-xs font-semibold text-teal-700">
                  Next Doctor Review: {activePatient.nextReviewDate}
                </div>
              )}
            </div>

            {/* Change Password (Synced to Super Admin) */}
            <form
              onSubmit={handlePasswordChange}
              className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2.5"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                <KeyRound className="h-4 w-4 text-teal-700" />
                Change Password (Syncs to Super Admin)
              </div>
              <input
                type="password"
                required
                value={currPass}
                onChange={(e) => setCurrPass(e.target.value)}
                placeholder="Current password"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                type="password"
                required
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="New password (min 4 chars)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              {passFeedback && (
                <div
                  className={`rounded-lg p-2 text-[11px] ${
                    passFeedback.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {passFeedback.text}
                </div>
              )}
              <button
                type="submit"
                className="min-h-[40px] w-full rounded-xl bg-slate-900 text-xs font-semibold text-white"
              >
                Update Password
              </button>
            </form>

            {/* Consent Settings */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-teal-700" />
                Consent & Privacy Settings
              </div>
              <label className="flex items-center justify-between gap-2 text-xs text-slate-700">
                <span>Share records with assigned doctors</span>
                <input
                  type="checkbox"
                  checked={activePatient.consentShareWithDoctors}
                  onChange={(e) =>
                    updatePatientConsent(activePatient.id, {
                      consentShareWithDoctors: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-teal-700"
                />
              </label>
              <label className="flex items-center justify-between gap-2 text-xs text-slate-700">
                <span>Lab preparation & report alerts</span>
                <input
                  type="checkbox"
                  checked={activePatient.consentLabNotifications}
                  onChange={(e) =>
                    updatePatientConsent(activePatient.id, {
                      consentLabNotifications: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-teal-700"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={logoutPatient}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700"
            >
              <LogOut className="h-4 w-4" />
              Log Out
            </button>
          </div>
        )}
      </div>

      {/* Bottom Tab Bar */}
      <nav className="z-20 grid h-[60px] shrink-0 grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur-md">
        {(
          [
            { id: 'home', label: 'Home', Icon: Home },
            { id: 'book', label: 'Book', Icon: Calendar },
            { id: 'records', label: 'Records', Icon: FileText },
            { id: 'learn', label: 'Learn', Icon: GraduationCap },
            { id: 'profile', label: 'Profile', Icon: User },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors ${
                active ? 'text-teal-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.4 : 1.8} />
              <span className={`text-[10px] tracking-tight ${active ? 'font-semibold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Modals Inside 375px Frame */}
      {showNotifications && (
        <div className="absolute inset-0 z-40 flex flex-col bg-white">
          <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-slate-200 px-4">
            <span className="text-sm font-bold text-slate-900">Notification Centre</span>
            <button
              type="button"
              onClick={() => setShowNotifications(false)}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5 device-scroll">
            {patientNotifs.map((n) => (
              <div key={n.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900">{n.title}</span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {formatDateTimeShort(n.createdAt)}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {ticketModalApt && (
        <div className="absolute inset-0 z-40 flex items-end bg-slate-900/50 backdrop-blur-xs">
          <div className="max-h-[88%] w-full overflow-y-auto rounded-t-3xl bg-white p-5 space-y-3 device-scroll">
            <div className="mx-auto h-1 w-10 rounded-full bg-slate-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">Confirmed Appointment Ticket</div>
                <div className="font-mono text-lg font-bold text-teal-700">
                  {ticketModalApt.ticketCode}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTicketModalApt(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="rounded-2xl border border-slate-200 p-3.5 space-y-2 text-xs">
              <div>
                <span className="text-slate-500">Patient:</span>{' '}
                <span className="font-semibold text-slate-900">
                  {activePatient.name} ({activePatient.id})
                </span>
              </div>
              <div>
                <span className="text-slate-500">Purpose:</span>{' '}
                <span className="font-semibold text-slate-900">
                  {formatPurpose(ticketModalApt.purpose)}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Date & Time:</span>{' '}
                <span className="font-mono font-semibold text-slate-900">
                  {ticketModalApt.confirmedDate} · {ticketModalApt.confirmedSlot}
                </span>
              </div>
              {ticketModalApt.doctorId && (
                <div>
                  <span className="text-slate-500">Doctor:</span>{' '}
                  <span className="font-semibold text-slate-900">
                    {doctors.find((d) => d.id === ticketModalApt.doctorId)?.name}
                  </span>
                </div>
              )}
            </div>
            {ticketModalApt.labBooking && (
              <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-3.5 space-y-1.5">
                <div className="text-xs font-bold text-teal-900">
                  Clinic-Approved Preparation Instructions
                </div>
                <div className="text-xs font-medium text-teal-800">
                  {ticketModalApt.labBooking.testName} ·{' '}
                  {formatTiming(ticketModalApt.labBooking.testTiming)}
                </div>
                <p className="text-xs leading-relaxed text-teal-900">
                  {ticketModalApt.labBooking.preparationInstructions}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {rescheduleModalApt && (
        <div className="absolute inset-0 z-40 flex items-end bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full rounded-t-3xl bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-slate-900">Request Another Date/Time</div>
              <button
                type="button"
                onClick={() => setRescheduleModalApt(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={altDate}
                onChange={(e) => setAltDate(e.target.value)}
                className="rounded-xl border border-slate-200 px-2.5 py-2 font-mono text-xs"
              />
              <select
                value={altSlot}
                onChange={(e) => setAltSlot(e.target.value)}
                className="rounded-xl border border-slate-200 px-2.5 py-2 font-mono text-xs"
              >
                {selectedClinic.standardSlots.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={altNote}
              onChange={(e) => setAltNote(e.target.value)}
              placeholder="Optional note"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={() => {
                patientRespondReschedule({
                  appointmentId: rescheduleModalApt.id,
                  action: 'request_alternate',
                  alternateDate: altDate,
                  alternateSlot: altSlot,
                  note: altNote,
                });
                setRescheduleModalApt(null);
              }}
              className="min-h-[44px] w-full rounded-xl bg-teal-700 text-xs font-semibold text-white"
            >
              Send Alternate Slot Request
            </button>
          </div>
        </div>
      )}

      {checkoutBook && (
        <div className="absolute inset-0 z-40 flex items-end bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full rounded-t-3xl bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">E-Book Checkout</span>
              <button
                type="button"
                onClick={() => setCheckoutBook(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-900">
              Demo Payment Simulation Only — Unlocks immediately in My Library.
            </div>
            <div className="text-xs font-semibold text-slate-900">{checkoutBook.title}</div>
            <div className="font-mono text-base font-bold text-teal-700">₹{checkoutBook.priceInr}</div>
            <button
              type="button"
              onClick={() => {
                purchaseEbookSimulated(checkoutBook.id);
                setCheckoutBook(null);
                setEbookShelf('library');
              }}
              className="min-h-[44px] w-full rounded-xl bg-teal-700 text-xs font-semibold text-white"
            >
              Pay ₹{checkoutBook.priceInr} & Unlock in My Library
            </button>
          </div>
        </div>
      )}

      {/* Multi-Page E-Book Reader with Persistent Bookmark */}
      {readingBook && (
        <div className="absolute inset-0 z-40 flex flex-col bg-white">
          <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-slate-200 px-4">
            <span className="text-xs font-bold text-slate-900 truncate pr-2">
              {readingBook.title}
            </span>
            <button
              type="button"
              onClick={() => setReadingBook(null)}
              className="flex h-9 w-9 items-center justify-center text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 device-scroll">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-mono">
                Page {currentPage} of {readingBook.pagesContent.length}
              </span>
              <button
                type="button"
                onClick={() => saveEbookBookmark(readingBook.id, currentPage)}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-semibold text-amber-900"
              >
                <Bookmark className="h-3.5 w-3.5" />
                Bookmark Page {currentPage}
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-800 min-h-[220px]">
              {readingBook.pagesContent[currentPage - 1] || readingBook.sampleChapter}
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 text-xs font-semibold disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <button
                type="button"
                disabled={currentPage >= readingBook.pagesContent.length}
                onClick={() =>
                  setCurrentPage((p) => Math.min(readingBook.pagesContent.length, p + 1))
                }
                className="flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-xl bg-slate-900 text-xs font-semibold text-white disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {checkoutCourse && (
        <div className="absolute inset-0 z-40 flex items-end bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full rounded-t-3xl bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">Course Checkout</span>
              <button
                type="button"
                onClick={() => setCheckoutCourse(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-900">
              Demo Payment Simulation Only — Unlocks in My Courses.
            </div>
            <div className="text-xs font-semibold text-slate-900">{checkoutCourse.title}</div>
            <div className="font-mono text-base font-bold text-teal-700">
              ₹{checkoutCourse.priceInr}
            </div>
            <button
              type="button"
              onClick={() => {
                purchasePaidCourseSimulated(checkoutCourse.id);
                setCheckoutCourse(null);
                setCourseShelf('my-courses');
                openCoursePlayer(checkoutCourse);
              }}
              className="min-h-[44px] w-full rounded-xl bg-teal-700 text-xs font-semibold text-white"
            >
              Pay ₹{checkoutCourse.priceInr} & Start Watching
            </button>
          </div>
        </div>
      )}

      {activeCourse && (
        <div className="absolute inset-0 z-40 flex flex-col bg-white">
          <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-slate-200 px-4">
            <span className="text-xs font-bold text-slate-900 truncate pr-2">
              {activeCourse.title}
            </span>
            <button
              type="button"
              onClick={() => {
                setActiveCourse(null);
                setPlayingLesson(null);
              }}
              className="flex h-9 w-9 items-center justify-center text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 device-scroll">
            {playingLesson && (
              <InteractiveVideoPlayer
                lesson={playingLesson}
                initialSeconds={
                  enrollments.find(
                    (e) => e.patientId === activePatient.id && e.courseId === activeCourse.id
                  )?.lessonProgressSeconds[playingLesson.id] || 0
                }
                onSaveProgress={(sec) =>
                  updateLessonWatchTime(activeCourse.id, playingLesson.id, sec)
                }
                onComplete={() => toggleLessonComplete(activeCourse.id, playingLesson.id)}
              />
            )}

            {activeCourse.modules.map((mod) => (
              <div key={mod.id} className="space-y-2">
                <div className="text-xs font-bold text-slate-900">{mod.title}</div>
                {mod.lessons.map((les) => {
                  const enr = enrollments.find(
                    (e) => e.patientId === activePatient.id && e.courseId === activeCourse.id
                  );
                  const done = enr?.completedLessonIds.includes(les.id) ?? false;
                  const savedSec = enr?.lessonProgressSeconds[les.id] || 0;
                  const isCurrent = playingLesson?.id === les.id;

                  return (
                    <div
                      key={les.id}
                      className={`rounded-xl border p-3 space-y-1.5 ${
                        isCurrent ? 'border-teal-700 bg-teal-50/40' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs font-semibold text-slate-900">{les.title}</div>
                        <span className="font-mono text-[11px] text-slate-500 shrink-0">
                          {les.durationMinutes}m
                        </span>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setPlayingLesson(les)}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-[11px] font-semibold text-white"
                        >
                          <Play className="h-3 w-3" />
                          {savedSec > 0 ? `Resume (${formatSecondsToMMSS(savedSec)})` : 'Start Watch'}
                        </button>
                        {done && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                            <Check className="h-3.5 w-3.5" />
                            Done
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
