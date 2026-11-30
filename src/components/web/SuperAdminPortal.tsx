import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Building2,
  ClipboardList,
  FlaskConical,
  GraduationCap,
  KeyRound,
  Plus,
  Shield,
} from 'lucide-react';
import { useDiaCare } from '../../context/DiaCareContext';
import {
  formatDateTimeShort,
  formatPurpose,
  formatSampleStatus,
  formatStatusLabel,
} from '../../utils/formatters';

type SuperTab = 'branches' | 'credentials' | 'reports' | 'ebooks' | 'courses' | 'audit';
type ReportPeriodMode = 'all' | 'date' | 'month' | 'year';
type ReportCategory = 'all' | 'patient' | 'lab' | 'ebooks' | 'courses';

export function SuperAdminPortal() {
  const {
    clinics,
    doctors,
    patients,
    appointments,
    consultations,
    labTemplates,
    ebooks,
    courses,
    orders,
    enrollments,
    auditEvents,
    toggleDoctorLeave,
    updateLabTemplatePrep,
    superAdminAddBranch,
    superAdminAddDoctor,
    superAdminAddEbook,
    superAdminAddCourse,
    toggleEbookPublished,
    toggleCoursePublished,
  } = useDiaCare();

  const [tab, setTab] = useState<SuperTab>('reports');

  // Reports Filter & Sort State
  const [periodMode, setPeriodMode] = useState<ReportPeriodMode>('month');
  const [selectedDate, setSelectedDate] = useState('2026-11-29');
  const [selectedMonth, setSelectedMonth] = useState('2026-11');
  const [selectedYear, setSelectedYear] = useState('2026');
  const [reportCategory, setReportCategory] = useState<ReportCategory>('all');
  const [reportSort, setReportSort] = useState<'newest' | 'oldest'>('newest');

  // Branch Registration State
  const [branchName, setBranchName] = useState('');
  const [branchAddress, setBranchAddress] = useState('');
  const [branchHasLab, setBranchHasLab] = useState(true);
  const [branchAdminUser, setBranchAdminUser] = useState('');
  const [branchAdminPass, setBranchAdminPass] = useState('clinic123');
  const [branchLabUser, setBranchLabUser] = useState('');
  const [branchLabPass, setBranchLabPass] = useState('lab123');

  // Doctor Registration State
  const [docName, setDocName] = useState('');
  const [docSpec, setDocSpec] = useState('Endocrinologist');
  const [docQual, setDocQual] = useState('MD, DM');
  const [docBranchId, setDocBranchId] = useState(clinics[0].id);
  const [docUser, setDocUser] = useState('');
  const [docPass, setDocPass] = useState('doctor123');

  // Lab Template Edit
  const [editingTplId, setEditingTplId] = useState<string | null>(null);
  const [prepDraft, setPrepDraft] = useState('');

  // E-Book Upload & Publish State
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('Dr. Kavita Rao');
  const [bookPrice, setBookPrice] = useState(349);
  const [bookDate, setBookDate] = useState('2026-11-29');
  const [bookPdf, setBookPdf] = useState('diacare_care_handbook.pdf');
  const [bookSummary, setBookSummary] = useState('');

  // Course Video Upload & Publish State
  const [cTitle, setCTitle] = useState('');
  const [cInstructor, setCInstructor] = useState('Dr. Vikram Menon');
  const [cIsFree, setCIsFree] = useState(false);
  const [cPrice, setCPrice] = useState(899);
  const [cDate, setCDate] = useState('2026-11-29');
  const [cVideoFile, setCVideoFile] = useState('glycemic_module_1.mp4');
  const [cMinutes, setCMinutes] = useState(18);
  const [cDesc, setCDesc] = useState('');

  const ebookOrders = orders.filter((o) => o.itemType === 'EBOOK');
  const ebookRevenue = ebookOrders.reduce((acc, o) => acc + o.amountInr, 0);
  const courseOrders = orders.filter((o) => o.itemType === 'COURSE');
  const courseRevenue = courseOrders.reduce((acc, o) => acc + o.amountInr, 0);

  // Period matching helper for Reports (Date-wise / Month-wise / Year-wise / All)
  const matchesPeriod = (dateOrIso: string) => {
    const ymd = dateOrIso.slice(0, 10);
    if (periodMode === 'all') return true;
    if (periodMode === 'date') return ymd === selectedDate;
    if (periodMode === 'month') return ymd.slice(0, 7) === selectedMonth;
    return ymd.slice(0, 4) === selectedYear;
  };

  const sortByDate = <T,>(items: T[], getDate: (item: T) => string) =>
    [...items].sort((a, b) =>
      reportSort === 'newest'
        ? getDate(b).localeCompare(getDate(a))
        : getDate(a).localeCompare(getDate(b))
    );

  const reportPatients = sortByDate(
    patients.filter((p) => matchesPeriod(p.registeredAt)),
    (p) => p.registeredAt
  );
  const reportConsultAppointments = sortByDate(
    appointments.filter(
      (a) =>
        a.purpose !== 'BLOOD_TEST' && matchesPeriod(a.confirmedDate || a.requestedDate)
    ),
    (a) => a.confirmedDate || a.requestedDate
  );
  const reportConsultRecords = sortByDate(
    consultations.filter((c) => matchesPeriod(c.visitDate)),
    (c) => c.visitDate
  );
  const reportLabAppointments = sortByDate(
    appointments.filter(
      (a) =>
        a.purpose === 'BLOOD_TEST' && matchesPeriod(a.confirmedDate || a.requestedDate)
    ),
    (a) => a.confirmedDate || a.requestedDate
  );
  const reportEbookOrders = sortByDate(
    ebookOrders.filter((o) => matchesPeriod(o.createdAt)),
    (o) => o.createdAt
  );
  const reportCourseOrders = sortByDate(
    courseOrders.filter((o) => matchesPeriod(o.createdAt)),
    (o) => o.createdAt
  );
  const reportCourseEnrollments = sortByDate(
    enrollments.filter((e) => matchesPeriod(e.enrolledAt)),
    (e) => e.enrolledAt
  );

  const filteredEbookRevenue = reportEbookOrders.reduce((s, o) => s + o.amountInr, 0);
  const filteredCourseRevenue = reportCourseOrders.reduce((s, o) => s + o.amountInr, 0);

  return (
    <div className="min-h-full bg-slate-50 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-3.5">
        <div>
          <div className="text-xs text-slate-500">DiaCare Enterprise / Super-Admin</div>
          <h1 className="text-base font-bold text-slate-900">
            Reports, Branches, Synced Credentials & Publishing
          </h1>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 overflow-x-auto">
          {(
            [
              { id: 'reports', label: 'Reports' },
              { id: 'branches', label: 'Branches & Doctors' },
              { id: 'credentials', label: 'Synced Passwords' },
              { id: 'ebooks', label: 'E-Books & Sales' },
              { id: 'courses', label: 'Courses & Sales' },
              { id: 'audit', label: 'Audit & Lab Rules' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                tab === t.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 space-y-5">
        {tab === 'branches' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Register New Branch (Optional Lab + Admin Credentials) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!branchName.trim() || !branchAdminUser.trim()) return;
                superAdminAddBranch({
                  name: branchName,
                  address: branchAddress || 'Bengaluru',
                  hasLab: branchHasLab,
                  adminUsername: branchAdminUser,
                  adminPassword: branchAdminPass,
                  labUsername: branchHasLab ? branchLabUser : undefined,
                  labPassword: branchHasLab ? branchLabPass : undefined,
                });
                setBranchName('');
                setBranchAddress('');
                setBranchAdminUser('');
                setBranchLabUser('');
              }}
              className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-4 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <Building2 className="h-4 w-4 text-teal-700" />
                Register Hospital Branch & Credentials
              </div>
              <input
                type="text"
                required
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                placeholder="Branch Name (e.g. DiaCare North — Hebbal)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={branchAddress}
                onChange={(e) => setBranchAddress(e.target.value)}
                placeholder="Branch Address"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={branchAdminUser}
                  onChange={(e) => setBranchAdminUser(e.target.value)}
                  placeholder="Branch Admin Username"
                  className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                />
                <input
                  type="text"
                  required
                  value={branchAdminPass}
                  onChange={(e) => setBranchAdminPass(e.target.value)}
                  placeholder="Admin Password"
                  className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={branchHasLab}
                  onChange={(e) => setBranchHasLab(e.target.checked)}
                  className="accent-teal-700"
                />
                This branch includes an in-house Diagnostic Lab
              </label>

              {branchHasLab && (
                <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2.5 border border-slate-200">
                  <input
                    type="text"
                    value={branchLabUser}
                    onChange={(e) => setBranchLabUser(e.target.value)}
                    placeholder="Lab Staff Username"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                  />
                  <input
                    type="text"
                    value={branchLabPass}
                    onChange={(e) => setBranchLabPass(e.target.value)}
                    placeholder="Lab Password"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                  />
                </div>
              )}

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-700 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Register Branch
              </button>
            </form>

            {/* Register Doctor */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!docName.trim() || !docUser.trim()) return;
                superAdminAddDoctor({
                  name: docName,
                  specialty: docSpec,
                  qualification: docQual,
                  clinicId: docBranchId,
                  username: docUser,
                  password: docPass,
                });
                setDocName('');
                setDocUser('');
              }}
              className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-4 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <Shield className="h-4 w-4 text-teal-700" />
                Register Branch Doctor & Login Credentials
              </div>
              <select
                value={docBranchId}
                onChange={(e) => setDocBranchId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {clinics.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  placeholder="Doctor Name (e.g. Dr. Arjun Iyer)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={docSpec}
                  onChange={(e) => setDocSpec(e.target.value)}
                  placeholder="Specialty"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={docQual}
                  onChange={(e) => setDocQual(e.target.value)}
                  placeholder="Qualification"
                  className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  value={docUser}
                  onChange={(e) => setDocUser(e.target.value)}
                  placeholder="Username (dr.iyer)"
                  className="rounded-lg border border-slate-300 px-2.5 py-2 font-mono text-xs"
                />
                <input
                  type="text"
                  required
                  value={docPass}
                  onChange={(e) => setDocPass(e.target.value)}
                  placeholder="Password"
                  className="rounded-lg border border-slate-300 px-2.5 py-2 font-mono text-xs"
                />
              </div>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Register Doctor
              </button>
            </form>

            {/* Branches & Doctors List */}
            <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-4 space-y-2">
              <div className="text-xs font-bold text-slate-900">
                Registered Branches ({clinics.length})
              </div>
              <div className="divide-y divide-slate-200 text-xs">
                {clinics.map((c) => (
                  <div key={c.id} className="py-2.5 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">{c.name}</span>
                      <span className="font-mono text-[11px] text-teal-700">
                        {c.hasLab ? 'Has Lab' : 'No Lab'}
                      </span>
                    </div>
                    <div className="text-slate-500">{c.address}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-4 space-y-2">
              <div className="text-xs font-bold text-slate-900">
                Registered Doctors ({doctors.length})
              </div>
              <div className="divide-y divide-slate-200 text-xs">
                {doctors.map((d) => (
                  <div key={d.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <div className="font-semibold text-slate-900">{d.name}</div>
                      <div className="text-slate-500">{d.specialty}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleDoctorLeave(d.id)}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                        d.onLeave
                          ? 'border-amber-300 bg-amber-50 text-amber-900'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      }`}
                    >
                      {d.onLeave ? 'On Leave' : 'Active'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'credentials' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-3 text-xs text-teal-900">
              Live Password Synchronization: Whenever a Patient, Branch Admin, or Doctor changes their password in their respective portal, the updated credential syncs here immediately.
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <KeyRound className="h-4 w-4 text-teal-700" />
                  Patient Credentials ({patients.length})
                </div>
                <div className="divide-y divide-slate-200 text-xs">
                  {patients.map((p) => (
                    <div key={p.id} className="py-2 space-y-0.5">
                      <div className="flex justify-between">
                        <span className="font-semibold text-slate-900">{p.name}</span>
                        <span className="font-mono text-teal-700">{p.id}</span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-600">
                        Password: <span className="font-semibold text-slate-900">{p.password}</span>
                      </div>
                      {p.lastPasswordUpdatedAt && (
                        <div className="text-[10px] text-emerald-700">
                          Synced {formatDateTimeShort(p.lastPasswordUpdatedAt)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                <div className="text-xs font-bold text-slate-900">
                  Branch Admin & Lab Credentials
                </div>
                <div className="divide-y divide-slate-200 text-xs">
                  {clinics.map((c) => (
                    <div key={c.id} className="py-2 space-y-0.5">
                      <div className="font-semibold text-slate-900">{c.name}</div>
                      <div className="font-mono text-[11px] text-slate-600">
                        Admin: {c.adminUsername} / {c.adminPassword}
                      </div>
                      {c.hasLab && c.labUsername && (
                        <div className="font-mono text-[11px] text-teal-700">
                          Lab: {c.labUsername} / {c.labPassword}
                        </div>
                      )}
                      {c.lastPasswordUpdatedAt && (
                        <div className="text-[10px] text-emerald-700">
                          Synced {formatDateTimeShort(c.lastPasswordUpdatedAt)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                <div className="text-xs font-bold text-slate-900">Doctor Credentials</div>
                <div className="divide-y divide-slate-200 text-xs">
                  {doctors.map((d) => (
                    <div key={d.id} className="py-2 space-y-0.5">
                      <div className="font-semibold text-slate-900">{d.name}</div>
                      <div className="font-mono text-[11px] text-slate-600">
                        {d.username} / {d.password}
                      </div>
                      {d.lastPasswordUpdatedAt && (
                        <div className="text-[10px] text-emerald-700">
                          Synced {formatDateTimeShort(d.lastPasswordUpdatedAt)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'ebooks' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Upload & Publish E-Book (Super Admin Exclusive) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!bookTitle.trim()) return;
                superAdminAddEbook({
                  title: bookTitle,
                  author: bookAuthor,
                  priceInr: Number(bookPrice) || 299,
                  publishDate: bookDate,
                  pdfFileName: bookPdf,
                  summary: bookSummary || 'Published by Super Admin for DiaCare patients.',
                  pagesContent: [
                    `Page 1 · ${bookTitle}: Overview & clinical foundation.`,
                    `Page 2 · Daily practical checklist and tracking guide.`,
                    `Page 3 · Follow-up preparation and clinic review questions.`,
                  ],
                });
                setBookTitle('');
                setBookSummary('');
              }}
              className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4 space-y-3 self-start"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <BookOpen className="h-4 w-4 text-teal-700" />
                Upload & Publish E-Book (PDF)
              </div>
              <input
                type="text"
                required
                value={bookTitle}
                onChange={(e) => setBookTitle(e.target.value)}
                placeholder="Book Name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={bookAuthor}
                  onChange={(e) => setBookAuthor(e.target.value)}
                  placeholder="Author"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  value={bookPrice}
                  onChange={(e) => setBookPrice(Number(e.target.value))}
                  placeholder="Price (INR)"
                  className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={bookDate}
                  onChange={(e) => setBookDate(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                />
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setBookPdf(f.name);
                  }}
                  className="text-[11px] text-slate-600"
                />
              </div>
              <textarea
                rows={2}
                value={bookSummary}
                onChange={(e) => setBookSummary(e.target.value)}
                placeholder="Book summary"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-teal-700 py-2 text-xs font-semibold text-white"
              >
                Upload PDF & Publish to Patients
              </button>
            </form>

            {/* E-Book Sales & Revenue Report */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">Total E-Books Sold</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                    {ebookOrders.length}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">Total E-Book Revenue</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-teal-700 tabular-nums">
                    ₹{ebookRevenue}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                <div className="text-xs font-bold text-slate-900">Published E-Books</div>
                <div className="divide-y divide-slate-200 text-xs">
                  {ebooks.map((b) => {
                    const soldCount = ebookOrders.filter((o) => o.itemId === b.id).length;
                    return (
                      <div key={b.id} className="flex items-center justify-between py-2.5 gap-3">
                        <div>
                          <div className="font-semibold text-slate-900">{b.title}</div>
                          <div className="font-mono text-[11px] text-slate-500">
                            ₹{b.priceInr} · Published {b.publishDate} · Sold: {soldCount} · Revenue: ₹
                            {soldCount * b.priceInr}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleEbookPublished(b.id)}
                          className={`rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                            b.published
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border-slate-200 bg-slate-100 text-slate-600'
                          }`}
                        >
                          {b.published ? 'Published' : 'Unpublished'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                <div className="text-xs font-bold text-slate-900">
                  E-Book Buyers & Order Report ({ebookOrders.length})
                </div>
                <div className="divide-y divide-slate-200 text-xs">
                  {ebookOrders.map((o) => (
                    <div key={o.id} className="flex items-center justify-between py-2">
                      <div>
                        <span className="font-semibold text-slate-900">{o.patientName}</span>{' '}
                        <span className="font-mono text-slate-500">({o.patientId})</span>
                        <div className="text-[11px] text-slate-500">{o.itemTitle}</div>
                      </div>
                      <span className="font-mono font-semibold text-teal-700">₹{o.amountInr}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'courses' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Upload & Publish Recorded Course (Super Admin Exclusive) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!cTitle.trim()) return;
                superAdminAddCourse({
                  title: cTitle,
                  instructor: cInstructor,
                  isFree: cIsFree,
                  priceInr: Number(cPrice) || 0,
                  uploadedDate: cDate,
                  videoFileName: cVideoFile,
                  description: cDesc || 'Recorded video session published by Super Admin.',
                  lessonTitle: `1.1 ${cTitle}`,
                  lessonMinutes: Number(cMinutes) || 15,
                });
                setCTitle('');
                setCDesc('');
              }}
              className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4 space-y-3 self-start"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <GraduationCap className="h-4 w-4 text-teal-700" />
                Upload & Publish Recorded Video Course
              </div>
              <input
                type="text"
                required
                value={cTitle}
                onChange={(e) => setCTitle(e.target.value)}
                placeholder="Course Name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={cInstructor}
                  onChange={(e) => setCInstructor(e.target.value)}
                  placeholder="Instructor"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="date"
                  value={cDate}
                  onChange={(e) => setCDate(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <label className="flex items-center gap-2 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={cIsFree}
                    onChange={(e) => setCIsFree(e.target.checked)}
                    className="accent-teal-700"
                  />
                  Free Course
                </label>
                {!cIsFree && (
                  <input
                    type="number"
                    value={cPrice}
                    onChange={(e) => setCPrice(Number(e.target.value))}
                    placeholder="Price INR"
                    className="w-28 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                  />
                )}
                <input
                  type="number"
                  value={cMinutes}
                  onChange={(e) => setCMinutes(Number(e.target.value))}
                  placeholder="Mins"
                  className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                />
              </div>
              <input
                type="file"
                accept="video/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setCVideoFile(f.name);
                }}
                className="w-full text-[11px] text-slate-600"
              />
              <textarea
                rows={2}
                value={cDesc}
                onChange={(e) => setCDesc(e.target.value)}
                placeholder="Course description"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-teal-700 py-2 text-xs font-semibold text-white"
              >
                Upload Video & Publish Course
              </button>
            </form>

            {/* Course Sales & Enrolments Report */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">Course Enrolments / Purchases</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                    {enrollments.length}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">Paid Course Revenue</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-teal-700 tabular-nums">
                    ₹{courseRevenue}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                <div className="text-xs font-bold text-slate-900">Published Video Courses</div>
                <div className="divide-y divide-slate-200 text-xs">
                  {courses.map((c) => (
                    <div key={c.id} className="flex items-center justify-between py-2.5 gap-3">
                      <div>
                        <div className="font-semibold text-slate-900">{c.title}</div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {c.isFree ? 'Free' : `₹${c.priceInr}`} · Uploaded {c.uploadedDate} · Video:{' '}
                          {c.videoFileName}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleCoursePublished(c.id)}
                        className={`rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                          c.published
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 bg-slate-100 text-slate-600'
                        }`}
                      >
                        {c.published ? 'Published' : 'Unpublished'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                <div className="text-xs font-bold text-slate-900">
                  Paid Course Buyers & Amounts ({courseOrders.length})
                </div>
                {courseOrders.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No paid course orders yet. Purchase a paid course in the Patient App/Website to see buyer & revenue details here.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 text-xs">
                    {courseOrders.map((o) => (
                      <div key={o.id} className="flex items-center justify-between py-2">
                        <div>
                          <span className="font-semibold text-slate-900">{o.patientName}</span>{' '}
                          <span className="font-mono text-slate-500">({o.patientId})</span>
                          <div className="text-[11px] text-slate-500">{o.itemTitle}</div>
                        </div>
                        <span className="font-mono font-semibold text-teal-700">₹{o.amountInr}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'reports' && (
          <div className="space-y-5">
            {/* Date-wise / Month-wise / Year-wise & Category Filter Bar */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <BarChart3 className="h-4 w-4 text-teal-700" />
                  Clinic Reports — Date-wise, Month-wise & Year-wise
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 text-xs">
                    {(
                      [
                        { id: 'date', label: 'Date-wise' },
                        { id: 'month', label: 'Month-wise' },
                        { id: 'year', label: 'Year-wise' },
                        { id: 'all', label: 'All Time' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPeriodMode(m.id)}
                        className={`rounded-md px-2.5 py-1 font-medium ${
                          periodMode === m.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  {periodMode === 'date' && (
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 font-mono text-xs"
                    />
                  )}
                  {periodMode === 'month' && (
                    <input
                      type="month"
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 font-mono text-xs"
                    />
                  )}
                  {periodMode === 'year' && (
                    <select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs"
                    >
                      <option value="2026">2026</option>
                      <option value="2027">2027</option>
                      <option value="2025">2025</option>
                    </select>
                  )}

                  <button
                    type="button"
                    onClick={() => setReportSort(reportSort === 'newest' ? 'oldest' : 'newest')}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    Sort: {reportSort === 'newest' ? 'Newest First' : 'Oldest First'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {(
                    [
                      { id: 'all', label: 'All Sections' },
                      { id: 'patient', label: 'Patient Side' },
                      { id: 'lab', label: 'Lab Side' },
                      { id: 'ebooks', label: 'E-Books Sold' },
                      { id: 'courses', label: 'Videos / Courses Sold' },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setReportCategory(cat.id)}
                      className={`rounded-md px-2.5 py-1 font-medium ${
                        reportCategory === cat.id
                          ? 'bg-teal-700 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Quick period presets for seeded dates */}
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <span>Quick Jump:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPeriodMode('month');
                      setSelectedMonth('2026-11');
                    }}
                    className="rounded border border-slate-200 px-2 py-0.5 font-mono hover:border-teal-600"
                  >
                    Nov 2026
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPeriodMode('month');
                      setSelectedMonth('2026-12');
                    }}
                    className="rounded border border-slate-200 px-2 py-0.5 font-mono hover:border-teal-600"
                  >
                    Dec 2026
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPeriodMode('year');
                      setSelectedYear('2026');
                    }}
                    className="rounded border border-slate-200 px-2 py-0.5 font-mono hover:border-teal-600"
                  >
                    Year 2026
                  </button>
                </div>
              </div>
            </div>

            {/* 4 Summary Metric Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs text-slate-500">Patient Side Activity</div>
                <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {reportPatients.length} <span className="text-xs font-normal text-slate-500">reg</span> ·{' '}
                  {reportConsultAppointments.length + reportConsultRecords.length}{' '}
                  <span className="text-xs font-normal text-slate-500">visits</span>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs text-slate-500">Lab Side Blood Tests</div>
                <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {reportLabAppointments.length}{' '}
                  <span className="text-xs font-normal text-slate-500">tests</span>
                </div>
                <div className="mt-0.5 text-[11px] text-teal-700 font-mono">
                  {
                    reportLabAppointments.filter(
                      (a) =>
                        a.labBooking?.sampleStatus === 'REPORT_READY' ||
                        a.labBooking?.sampleStatus === 'REPORT_COLLECTED'
                    ).length
                  }{' '}
                  ready / collected
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs text-slate-500">E-Books Sold</div>
                <div className="mt-1 font-mono text-2xl font-bold text-teal-700 tabular-nums">
                  {reportEbookOrders.length}{' '}
                  <span className="text-xs font-normal text-slate-500">sold</span> · ₹{filteredEbookRevenue}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs text-slate-500">Video Courses Sold / Enrolled</div>
                <div className="mt-1 font-mono text-2xl font-bold text-teal-700 tabular-nums">
                  {reportCourseOrders.length}{' '}
                  <span className="text-xs font-normal text-slate-500">paid</span> · {reportCourseEnrollments.length}{' '}
                  <span className="text-xs font-normal text-slate-500">enrolled</span> · ₹{filteredCourseRevenue}
                </div>
              </div>
            </div>

            {/* Detailed Report Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {(reportCategory === 'all' || reportCategory === 'patient') && (
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <div className="text-xs font-bold text-slate-900">
                    Patient Registrations & Consultations ({reportPatients.length + reportConsultAppointments.length})
                  </div>
                  {reportPatients.length === 0 && reportConsultAppointments.length === 0 ? (
                    <p className="text-xs text-slate-500">No patient activity for the selected period.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="border-b border-slate-200 text-slate-500">
                          <tr>
                            <th className="py-1.5 pr-2">Date</th>
                            <th className="py-1.5 pr-2">Patient</th>
                            <th className="py-1.5 pr-2">Type</th>
                            <th className="py-1.5 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {reportPatients.map((p) => (
                            <tr key={`reg-${p.id}`}>
                              <td className="py-2 pr-2 font-mono text-[11px] text-slate-500">
                                {p.registeredAt.slice(0, 10)}
                              </td>
                              <td className="py-2 pr-2 font-medium text-slate-900">
                                {p.name} ({p.id})
                              </td>
                              <td className="py-2 pr-2 text-slate-600">Registration</td>
                              <td className="py-2 text-right text-emerald-700 font-medium">Active</td>
                            </tr>
                          ))}
                          {reportConsultAppointments.map((a) => {
                            const pt = patients.find((p) => p.id === a.patientId);
                            return (
                              <tr key={a.id}>
                                <td className="py-2 pr-2 font-mono text-[11px] text-slate-500">
                                  {a.confirmedDate || a.requestedDate}
                                </td>
                                <td className="py-2 pr-2 font-medium text-slate-900">
                                  {pt?.name || a.patientId}
                                </td>
                                <td className="py-2 pr-2 text-slate-600">{formatPurpose(a.purpose)}</td>
                                <td className="py-2 text-right font-medium text-slate-800">
                                  {formatStatusLabel(a.status)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {(reportCategory === 'all' || reportCategory === 'lab') && (
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <div className="text-xs font-bold text-slate-900">
                    Lab Side Report ({reportLabAppointments.length})
                  </div>
                  {reportLabAppointments.length === 0 ? (
                    <p className="text-xs text-slate-500">No lab bookings for the selected period.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="border-b border-slate-200 text-slate-500">
                          <tr>
                            <th className="py-1.5 pr-2">Date</th>
                            <th className="py-1.5 pr-2">Patient</th>
                            <th className="py-1.5 pr-2">Lab Test</th>
                            <th className="py-1.5 text-right">Sample Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {reportLabAppointments.map((a) => {
                            const pt = patients.find((p) => p.id === a.patientId);
                            return (
                              <tr key={a.id}>
                                <td className="py-2 pr-2 font-mono text-[11px] text-slate-500">
                                  {a.confirmedDate || a.requestedDate}
                                </td>
                                <td className="py-2 pr-2 font-medium text-slate-900">
                                  {pt?.name || a.patientId}
                                </td>
                                <td className="py-2 pr-2 text-slate-600">
                                  {a.labBooking?.testName}
                                </td>
                                <td className="py-2 text-right font-medium text-teal-700">
                                  {formatSampleStatus(a.labBooking?.sampleStatus || 'SCHEDULED')}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {(reportCategory === 'all' || reportCategory === 'ebooks') && (
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                    <span>E-Books Sales Report ({reportEbookOrders.length} sold)</span>
                    <span className="font-mono text-teal-700">Total: ₹{filteredEbookRevenue}</span>
                  </div>
                  {reportEbookOrders.length === 0 ? (
                    <p className="text-xs text-slate-500">No e-book sales in the selected period.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="border-b border-slate-200 text-slate-500">
                          <tr>
                            <th className="py-1.5 pr-2">Date</th>
                            <th className="py-1.5 pr-2">Buyer</th>
                            <th className="py-1.5 pr-2">E-Book Title</th>
                            <th className="py-1.5 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {reportEbookOrders.map((o) => (
                            <tr key={o.id}>
                              <td className="py-2 pr-2 font-mono text-[11px] text-slate-500">
                                {o.createdAt.slice(0, 10)}
                              </td>
                              <td className="py-2 pr-2 font-medium text-slate-900">
                                {o.patientName}
                              </td>
                              <td className="py-2 pr-2 text-slate-600">{o.itemTitle}</td>
                              <td className="py-2 text-right font-mono font-semibold text-teal-700 tabular-nums">
                                ₹{o.amountInr}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {(reportCategory === 'all' || reportCategory === 'courses') && (
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                    <span>
                      Video Courses Sales & Enrolments ({reportCourseOrders.length} paid · {reportCourseEnrollments.length} enrolled)
                    </span>
                    <span className="font-mono text-teal-700">Total: ₹{filteredCourseRevenue}</span>
                  </div>
                  {reportCourseOrders.length === 0 && reportCourseEnrollments.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No video course sales or enrolments in the selected period.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="border-b border-slate-200 text-slate-500">
                          <tr>
                            <th className="py-1.5 pr-2">Date</th>
                            <th className="py-1.5 pr-2">Patient</th>
                            <th className="py-1.5 pr-2">Course Title</th>
                            <th className="py-1.5 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {reportCourseOrders.map((o) => (
                            <tr key={o.id}>
                              <td className="py-2 pr-2 font-mono text-[11px] text-slate-500">
                                {o.createdAt.slice(0, 10)}
                              </td>
                              <td className="py-2 pr-2 font-medium text-slate-900">
                                {o.patientName}
                              </td>
                              <td className="py-2 pr-2 text-slate-600">{o.itemTitle}</td>
                              <td className="py-2 text-right font-mono font-semibold text-teal-700 tabular-nums">
                                ₹{o.amountInr}
                              </td>
                            </tr>
                          ))}
                          {reportCourseEnrollments
                            .filter(
                              (e) =>
                                !reportCourseOrders.some(
                                  (o) => o.patientId === e.patientId && o.itemId === e.courseId
                                )
                            )
                            .map((e) => {
                              const pt = patients.find((p) => p.id === e.patientId);
                              const crs = courses.find((c) => c.id === e.courseId);
                              return (
                                <tr key={`${e.patientId}-${e.courseId}`}>
                                  <td className="py-2 pr-2 font-mono text-[11px] text-slate-500">
                                    {e.enrolledAt.slice(0, 10)}
                                  </td>
                                  <td className="py-2 pr-2 font-medium text-slate-900">
                                    {pt?.name || e.patientId}
                                  </td>
                                  <td className="py-2 pr-2 text-slate-600">
                                    {crs?.title || e.courseId}
                                  </td>
                                  <td className="py-2 text-right font-mono text-emerald-700">
                                    Free Enrol
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'audit' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <FlaskConical className="h-4 w-4 text-teal-700" />
                Lab Preparation Protocols
              </div>
              <div className="divide-y divide-slate-200">
                {labTemplates.map((tpl) => (
                  <div key={tpl.id} className="py-3 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">{tpl.name}</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (editingTplId === tpl.id) setEditingTplId(null);
                          else {
                            setEditingTplId(tpl.id);
                            setPrepDraft(tpl.defaultPrepInstructions);
                          }
                        }}
                        className="font-semibold text-teal-700 hover:underline"
                      >
                        {editingTplId === tpl.id ? 'Cancel' : 'Edit'}
                      </button>
                    </div>
                    <p className="text-slate-600">{tpl.defaultPrepInstructions}</p>
                    {editingTplId === tpl.id && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={prepDraft}
                          onChange={(e) => setPrepDraft(e.target.value)}
                          className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            updateLabTemplatePrep(tpl.id, prepDraft);
                            setEditingTplId(null);
                          }}
                          className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Save
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <ClipboardList className="h-4 w-4 text-teal-700" />
                Live Audit Log ({auditEvents.length})
              </div>
              <div className="max-h-[400px] overflow-y-auto divide-y divide-slate-200 text-xs device-scroll">
                {auditEvents.map((ev) => (
                  <div key={ev.id} className="py-2 flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-slate-900">{ev.action}</div>
                      <div className="text-[11px] text-slate-500">
                        {ev.actor} ({ev.role}) · {ev.target}
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0 tabular-nums">
                      {formatDateTimeShort(ev.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
