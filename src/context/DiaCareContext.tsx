import React, { createContext, useContext, useState } from 'react';
import {
  COURSE_THUMB_IMAGE,
  EBOOK_COVER_IMAGE,
  SEED_APPOINTMENTS,
  SEED_AUDIT_EVENTS,
  SEED_BOOKMARKS,
  SEED_CLINICS,
  SEED_CONSULTATIONS,
  SEED_COURSES,
  SEED_DOCTORS,
  SEED_DOCUMENTS,
  SEED_EBOOKS,
  SEED_ENROLLMENTS,
  SEED_LAB_TEMPLATES,
  SEED_NOTIFICATIONS,
  SEED_ORDERS,
  SEED_PATIENTS,
} from '../data/seedData';
import {
  Appointment,
  AppointmentPurpose,
  AuditEvent,
  BookBookmark,
  ClinicBranch,
  ConsultationRecord,
  Course,
  DemoOrder,
  DoctorProfile,
  DocumentCategory,
  Ebook,
  Enrollment,
  LabMetricRow,
  LabTestTemplate,
  MedicalDocument,
  NotificationItem,
  PatientProfile,
  PrescriptionRow,
  SampleStatus,
  TestTiming,
} from '../types/diacare';

interface NewAppointmentInput {
  purpose: AppointmentPurpose;
  clinicId: string;
  requestedDate: string;
  requestedSlot: string;
  notes?: string;
  testTiming?: TestTiming;
  testName?: string;
}

interface ConfirmAppointmentInput {
  appointmentId: string;
  confirmedDate: string;
  confirmedSlot: string;
  doctorId?: string;
  labServiceId?: string;
  preparationInstructions?: string;
  bringPriorReportsReminder?: boolean;
}

interface DiaCareContextValue {
  clinics: ClinicBranch[];
  doctors: DoctorProfile[];
  patients: PatientProfile[];
  activePatient: PatientProfile;
  isPatientAuthenticated: boolean;
  loggedInAdminBranchId: string | null;
  loggedInDoctorId: string | null;
  activeDoctorId: string;
  labTemplates: LabTestTemplate[];
  appointments: Appointment[];
  documents: MedicalDocument[];
  consultations: ConsultationRecord[];
  notifications: NotificationItem[];
  ebooks: Ebook[];
  bookmarks: BookBookmark[];
  courses: Course[];
  enrollments: Enrollment[];
  orders: DemoOrder[];
  auditEvents: AuditEvent[];
  lastSyncBanner: string | null;

  // Patient Auth & Profile
  loginPatient: (patientId: string, password: string) => { ok: boolean; error?: string };
  logoutPatient: () => void;
  changePatientPassword: (
    currentPassword: string,
    newPassword: string
  ) => { ok: boolean; error?: string };
  setActivePatientId: (id: string) => void;
  updatePatientConsent: (
    patientId: string,
    patch: Partial<
      Pick<
        PatientProfile,
        'consentShareWithDoctors' | 'consentLabNotifications' | 'consentDigitalRecords'
      >
    >
  ) => void;

  // Admin Auth & Patient Registration
  loginAdmin: (username: string, password: string) => { ok: boolean; error?: string };
  logoutAdmin: () => void;
  changeAdminPassword: (
    currentPassword: string,
    newPassword: string
  ) => { ok: boolean; error?: string };
  adminRegisterPatient: (input: {
    name: string;
    email: string;
    phone: string;
    dob: string;
    bloodGroup: string;
    diabetesType: string;
    clinicId: string;
    password: string;
  }) => PatientProfile;

  // Doctor Auth & Password
  loginDoctor: (username: string, password: string) => { ok: boolean; error?: string };
  logoutDoctor: () => void;
  changeDoctorPassword: (
    currentPassword: string,
    newPassword: string
  ) => { ok: boolean; error?: string };
  setActiveDoctorId: (id: string) => void;

  // Appointment & Lab Workflows
  createAppointmentRequest: (
    input: NewAppointmentInput
  ) => { ok: boolean; error?: string; appointment?: Appointment };
  adminConfirmAppointment: (input: ConfirmAppointmentInput) => { ok: boolean; error?: string };
  adminProposeReschedule: (input: {
    appointmentId: string;
    proposedDate: string;
    proposedSlot: string;
    reason: string;
  }) => void;
  adminDeclineAppointment: (appointmentId: string, reason: string) => void;
  patientRespondReschedule: (input: {
    appointmentId: string;
    action: 'accept' | 'decline' | 'request_alternate';
    alternateDate?: string;
    alternateSlot?: string;
    note?: string;
  }) => void;
  updateLabSampleStatus: (appointmentId: string, sampleStatus: SampleStatus) => void;
  attachVerifiedLabReport: (input: {
    appointmentId: string;
    reportTitle: string;
    summary: string;
  }) => void;

  // Medical Records & Consultations
  uploadMedicalDocument: (input: {
    patientId: string;
    uploadedBy: string;
    category: DocumentCategory;
    title: string;
    fileName: string;
    documentDate: string;
    summary: string;
    imageDataUrl?: string;
    prescriptionRows?: PrescriptionRow[];
    labMetrics?: LabMetricRow[];
  }) => void;
  saveConsultationRecord: (input: {
    appointmentId?: string;
    patientId: string;
    doctorId: string;
    purpose: AppointmentPurpose;
    notes: string;
    diagnosis: string;
    carePlan: string;
    prescription: string;
    prescriptionRows?: PrescriptionRow[];
    nextReviewDate?: string;
  }) => void;
  updatePatientNextReview: (patientId: string, nextReviewDate: string) => void;

  // E-books, Bookmarks & Courses Video Resume
  purchaseEbookSimulated: (ebookId: string) => { ok: boolean };
  saveEbookBookmark: (ebookId: string, page: number) => void;
  enrollFreeCourse: (courseId: string) => void;
  purchasePaidCourseSimulated: (courseId: string) => void;
  updateLessonWatchTime: (courseId: string, lessonId: string, seconds: number) => void;
  toggleLessonComplete: (courseId: string, lessonId: string) => void;

  // Notifications & Super Admin Management
  markPatientNotificationsRead: () => void;
  sendPhotoReminderToPatient: (patientId: string) => void;
  toggleDoctorLeave: (doctorId: string) => void;
  updateLabTemplatePrep: (templateId: string, prep: string) => void;
  superAdminAddBranch: (input: {
    name: string;
    address: string;
    hasLab: boolean;
    adminUsername: string;
    adminPassword: string;
    labUsername?: string;
    labPassword?: string;
  }) => ClinicBranch;
  superAdminAddDoctor: (input: {
    name: string;
    specialty: string;
    qualification: string;
    clinicId: string;
    username: string;
    password: string;
  }) => DoctorProfile;
  superAdminAddEbook: (input: {
    title: string;
    author: string;
    priceInr: number;
    publishDate: string;
    pdfFileName: string;
    summary: string;
    pagesContent: string[];
  }) => Ebook;
  superAdminAddCourse: (input: {
    title: string;
    instructor: string;
    isFree: boolean;
    priceInr: number;
    uploadedDate: string;
    videoFileName: string;
    description: string;
    lessonTitle: string;
    lessonMinutes: number;
  }) => Course;
  toggleEbookPublished: (ebookId: string) => void;
  toggleCoursePublished: (courseId: string) => void;
  resetDemoState: () => void;
  dismissSyncBanner: () => void;
}

const DiaCareContext = createContext<DiaCareContextValue | null>(null);

function nowIso() {
  return new Date().toISOString();
}

export function DiaCareProvider({ children }: { children: React.ReactNode }) {
  const [clinics, setClinics] = useState<ClinicBranch[]>(SEED_CLINICS);
  const [doctors, setDoctors] = useState<DoctorProfile[]>(SEED_DOCTORS);
  const [patients, setPatients] = useState<PatientProfile[]>(SEED_PATIENTS);
  const [activePatientId, setActivePatientId] = useState<string>(SEED_PATIENTS[0].id);
  const [isPatientAuthenticated, setPatientAuthenticated] = useState<boolean>(true);
  const [loggedInAdminBranchId, setLoggedInAdminBranchId] = useState<string | null>(
    SEED_CLINICS[0].id
  );
  const [loggedInDoctorId, setLoggedInDoctorId] = useState<string | null>(SEED_DOCTORS[0].id);
  const [activeDoctorId, setActiveDoctorId] = useState<string>(SEED_DOCTORS[0].id);
  const [labTemplates, setLabTemplates] = useState<LabTestTemplate[]>(SEED_LAB_TEMPLATES);
  const [appointments, setAppointments] = useState<Appointment[]>(SEED_APPOINTMENTS);
  const [documents, setDocuments] = useState<MedicalDocument[]>(SEED_DOCUMENTS);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>(SEED_CONSULTATIONS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(SEED_NOTIFICATIONS);
  const [ebooks, setEbooks] = useState<Ebook[]>(SEED_EBOOKS);
  const [bookmarks, setBookmarks] = useState<BookBookmark[]>(SEED_BOOKMARKS);
  const [courses, setCourses] = useState<Course[]>(SEED_COURSES);
  const [enrollments, setEnrollments] = useState<Enrollment[]>(SEED_ENROLLMENTS);
  const [orders, setOrders] = useState<DemoOrder[]>(SEED_ORDERS);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(SEED_AUDIT_EVENTS);
  const [lastSyncBanner, setLastSyncBanner] = useState<string | null>(null);

  const activePatient = patients.find((p) => p.id === activePatientId) || patients[0];

  const pushAudit = (actor: string, role: AuditEvent['role'], action: string, target: string) => {
    setAuditEvents((prev) => [
      {
        id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        actor,
        role,
        action,
        target,
        timestamp: nowIso(),
      },
      ...prev,
    ]);
  };

  const pushNotification = (notif: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>) => {
    setNotifications((prev) => [
      {
        ...notif,
        id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        createdAt: nowIso(),
        read: false,
      },
      ...prev,
    ]);
  };

  const triggerSync = (msg: string) => {
    setLastSyncBanner(msg);
  };

  // Patient Auth
  const loginPatient: DiaCareContextValue['loginPatient'] = (patientId, password) => {
    const match = patients.find(
      (p) => p.id.toUpperCase() === patientId.trim().toUpperCase() && p.password === password
    );
    if (!match) {
      return { ok: false, error: 'Invalid Patient ID or Password.' };
    }
    setActivePatientId(match.id);
    setPatientAuthenticated(true);
    pushAudit(match.name, 'Patient', 'Patient Logged In', match.id);
    triggerSync(`Signed in as ${match.name} (${match.id}) across Mobile & Patient Web.`);
    return { ok: true };
  };

  const logoutPatient = () => {
    setPatientAuthenticated(false);
    triggerSync('Patient signed out across Mobile & Patient Web.');
  };

  const changePatientPassword: DiaCareContextValue['changePatientPassword'] = (
    currentPassword,
    newPassword
  ) => {
    if (activePatient.password !== currentPassword) {
      return { ok: false, error: 'Current password does not match.' };
    }
    if (newPassword.trim().length < 4) {
      return { ok: false, error: 'New password must be at least 4 characters.' };
    }
    const updatedAt = nowIso();
    setPatients((prev) =>
      prev.map((p) =>
        p.id === activePatient.id
          ? { ...p, password: newPassword.trim(), lastPasswordUpdatedAt: updatedAt }
          : p
      )
    );
    pushAudit(
      activePatient.name,
      'Patient',
      'Updated Patient Password (Synced to Super Admin)',
      activePatient.id
    );
    triggerSync(
      `Password updated for ${activePatient.id} and synchronized with Super-Admin directory.`
    );
    return { ok: true };
  };

  // Admin Auth & Patient Registration
  const loginAdmin: DiaCareContextValue['loginAdmin'] = (username, password) => {
    const branch = clinics.find(
      (c) =>
        (c.adminUsername.toLowerCase() === username.trim().toLowerCase() &&
          c.adminPassword === password) ||
        (c.hasLab &&
          c.labUsername?.toLowerCase() === username.trim().toLowerCase() &&
          c.labPassword === password)
    );
    if (!branch) {
      return { ok: false, error: 'Invalid Clinic Admin / Lab username or password.' };
    }
    setLoggedInAdminBranchId(branch.id);
    pushAudit(username.trim(), 'Clinic Admin', 'Clinic Admin Signed In', branch.name);
    return { ok: true };
  };

  const logoutAdmin = () => {
    setLoggedInAdminBranchId(null);
  };

  const changeAdminPassword: DiaCareContextValue['changeAdminPassword'] = (
    currentPassword,
    newPassword
  ) => {
    const branch = clinics.find((c) => c.id === loggedInAdminBranchId);
    if (!branch) return { ok: false, error: 'Not signed in.' };
    if (branch.adminPassword !== currentPassword) {
      return { ok: false, error: 'Current admin password is incorrect.' };
    }
    if (newPassword.trim().length < 4) {
      return { ok: false, error: 'New password must be at least 4 characters.' };
    }
    const updatedAt = nowIso();
    setClinics((prev) =>
      prev.map((c) =>
        c.id === branch.id
          ? { ...c, adminPassword: newPassword.trim(), lastPasswordUpdatedAt: updatedAt }
          : c
      )
    );
    pushAudit(
      branch.adminUsername,
      'Clinic Admin',
      'Updated Branch Admin Password (Synced to Super Admin)',
      branch.name
    );
    triggerSync(`Branch admin password updated and synced to Super-Admin.`);
    return { ok: true };
  };

  const adminRegisterPatient: DiaCareContextValue['adminRegisterPatient'] = (input) => {
    const code = Math.floor(1000 + Math.random() * 9000);
    const newPatient: PatientProfile = {
      id: `DC-2026-${code}`,
      password: input.password.trim() || 'patient123',
      name: input.name.trim(),
      email: input.email.trim() || `${input.name.trim().toLowerCase().replace(/\s+/g, '.')}@example.in`,
      phone: input.phone.trim(),
      dob: input.dob,
      bloodGroup: input.bloodGroup || 'O+',
      diabetesType: input.diabetesType || 'Type 2 Diabetes',
      clinicId: input.clinicId || clinics[0].id,
      consentShareWithDoctors: true,
      consentLabNotifications: true,
      consentDigitalRecords: true,
      registeredAt: nowIso(),
    };
    setPatients((prev) => [newPatient, ...prev]);
    pushAudit(
      'Clinic Admin',
      'Clinic Admin',
      'Registered New Patient & Issued Credentials',
      `${newPatient.id} (${newPatient.name})`
    );
    pushNotification({
      recipientRole: 'patient',
      patientId: newPatient.id,
      title: `Account Created · ${newPatient.id}`,
      message: `Clinic Admin created your account. Use Patient ID ${newPatient.id} and your issued password to sign in.`,
      category: 'appointment',
    });
    triggerSync(`Admin registered ${newPatient.name} (${newPatient.id}) — ready for Patient Login.`);
    return newPatient;
  };

  // Doctor Auth
  const loginDoctor: DiaCareContextValue['loginDoctor'] = (username, password) => {
    const doc = doctors.find(
      (d) =>
        d.username.toLowerCase() === username.trim().toLowerCase() && d.password === password
    );
    if (!doc) {
      return { ok: false, error: 'Invalid Doctor username or password.' };
    }
    setLoggedInDoctorId(doc.id);
    setActiveDoctorId(doc.id);
    pushAudit(doc.name, 'Doctor', 'Doctor Logged In', doc.username);
    return { ok: true };
  };

  const logoutDoctor = () => {
    setLoggedInDoctorId(null);
  };

  const changeDoctorPassword: DiaCareContextValue['changeDoctorPassword'] = (
    currentPassword,
    newPassword
  ) => {
    const doc = doctors.find((d) => d.id === loggedInDoctorId);
    if (!doc) return { ok: false, error: 'Not signed in.' };
    if (doc.password !== currentPassword) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    if (newPassword.trim().length < 4) {
      return { ok: false, error: 'New password must be at least 4 characters.' };
    }
    const updatedAt = nowIso();
    setDoctors((prev) =>
      prev.map((d) =>
        d.id === doc.id
          ? { ...d, password: newPassword.trim(), lastPasswordUpdatedAt: updatedAt }
          : d
      )
    );
    pushAudit(
      doc.name,
      'Doctor',
      'Updated Doctor Password (Synced to Super Admin)',
      doc.username
    );
    triggerSync(`Doctor password updated for ${doc.name} and synced to Super-Admin.`);
    return { ok: true };
  };

  const updatePatientConsent: DiaCareContextValue['updatePatientConsent'] = (patientId, patch) => {
    setPatients((prev) => prev.map((p) => (p.id === patientId ? { ...p, ...patch } : p)));
    pushAudit(activePatient.name, 'Patient', 'Updated Privacy & Consent Preferences', patientId);
  };

  const createAppointmentRequest: DiaCareContextValue['createAppointmentRequest'] = (input) => {
    const aptId = `apt-${Date.now().toString().slice(-4)}`;
    const newApt: Appointment = {
      id: aptId,
      patientId: activePatient.id,
      clinicId: input.clinicId,
      purpose: input.purpose,
      requestedDate: input.requestedDate,
      requestedSlot: input.requestedSlot,
      status: 'REQUESTED',
      notes: input.notes?.trim() || undefined,
      labBooking:
        input.purpose === 'BLOOD_TEST'
          ? {
              testName: input.testName?.trim() || 'Test as advised by clinician',
              testTiming: input.testTiming || 'OTHER',
              sampleStatus: 'SCHEDULED',
            }
          : undefined,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    setAppointments((prev) => [newApt, ...prev]);
    const purposeLabel =
      input.purpose === 'BLOOD_TEST'
        ? 'Blood Test Request'
        : input.purpose === 'EXISTING_REPORT_REVIEW'
          ? 'Existing Report Review'
          : 'Doctor Consultation';

    pushNotification({
      recipientRole: 'patient',
      patientId: activePatient.id,
      title: `${purposeLabel} Received`,
      message: `Request for ${input.requestedDate} at ${input.requestedSlot} is awaiting Clinic Admin confirmation.`,
      category: 'appointment',
    });
    pushNotification({
      recipientRole: 'admin',
      title: `New ${purposeLabel} · ${activePatient.id}`,
      message: `${activePatient.name} requested ${input.requestedDate} (${input.requestedSlot}).`,
      category: 'appointment',
    });
    pushAudit(
      activePatient.name,
      'Patient',
      `Submitted ${purposeLabel}`,
      `${aptId} (${input.requestedDate} ${input.requestedSlot})`
    );
    triggerSync(`Appointment request submitted for ${activePatient.name} — ready in Clinic Admin queue.`);
    return { ok: true, appointment: newApt };
  };

  const adminConfirmAppointment: DiaCareContextValue['adminConfirmAppointment'] = (input) => {
    const target = appointments.find((a) => a.id === input.appointmentId);
    if (!target) return { ok: false, error: 'Appointment not found.' };

    if (target.purpose !== 'BLOOD_TEST' && input.doctorId) {
      const collision = appointments.find(
        (a) =>
          a.id !== target.id &&
          a.status === 'CONFIRMED' &&
          a.doctorId === input.doctorId &&
          a.confirmedDate === input.confirmedDate &&
          a.confirmedSlot === input.confirmedSlot
      );
      if (collision) {
        return {
          ok: false,
          error: `Slot collision: Selected doctor already has a confirmed booking (${collision.ticketCode || collision.id}) on ${input.confirmedDate} at ${input.confirmedSlot}.`,
        };
      }
    }

    if (target.purpose === 'BLOOD_TEST') {
      const labCount = appointments.filter(
        (a) =>
          a.id !== target.id &&
          a.purpose === 'BLOOD_TEST' &&
          a.status === 'CONFIRMED' &&
          a.clinicId === target.clinicId &&
          a.confirmedDate === input.confirmedDate &&
          a.confirmedSlot === input.confirmedSlot
      ).length;
      if (labCount >= 2) {
        return {
          ok: false,
          error: `Lab bay capacity full for ${input.confirmedDate} at ${input.confirmedSlot}. Please propose another slot.`,
        };
      }
    }

    const ticketCode = target.ticketCode || `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
    const prepText =
      target.purpose === 'BLOOD_TEST'
        ? input.preparationInstructions?.trim() ||
          'Please follow the specific preparation guidance confirmed by DiaCare Clinic Laboratory.'
        : undefined;

    setAppointments((prev) =>
      prev.map((a) =>
        a.id === target.id
          ? {
              ...a,
              ticketCode,
              confirmedDate: input.confirmedDate,
              confirmedSlot: input.confirmedSlot,
              doctorId: target.purpose !== 'BLOOD_TEST' ? input.doctorId : undefined,
              labServiceId: target.purpose === 'BLOOD_TEST' ? input.labServiceId : undefined,
              status: 'CONFIRMED',
              labBooking: a.labBooking
                ? {
                    ...a.labBooking,
                    preparationInstructions: prepText,
                    bringPriorReportsReminder: input.bringPriorReportsReminder ?? true,
                    sampleStatus: a.labBooking.sampleStatus || 'SCHEDULED',
                  }
                : undefined,
              updatedAt: nowIso(),
            }
          : a
      )
    );

    const docName = doctors.find((d) => d.id === input.doctorId)?.name;
    const notifMsg =
      target.purpose === 'BLOOD_TEST'
        ? `Ticket ${ticketCode} confirmed for ${input.confirmedDate} at ${input.confirmedSlot}. Prep: ${prepText}`
        : `Ticket ${ticketCode} confirmed for ${input.confirmedDate} at ${input.confirmedSlot}${docName ? ` with ${docName}` : ''}.`;

    pushNotification({
      recipientRole: 'patient',
      patientId: target.patientId,
      title: `Appointment Confirmed · ${ticketCode}`,
      message: notifMsg,
      category: target.purpose === 'BLOOD_TEST' ? 'lab' : 'appointment',
    });
    pushAudit(
      'Clinic Admin',
      'Clinic Admin',
      `Confirmed ${target.purpose} (${ticketCode})`,
      `Patient ${target.patientId} · ${input.confirmedDate} ${input.confirmedSlot}`
    );
    triggerSync(`Confirmed ${ticketCode} — Patient ticket & notification updated live.`);
    return { ok: true };
  };

  const adminProposeReschedule: DiaCareContextValue['adminProposeReschedule'] = (input) => {
    const target = appointments.find((a) => a.id === input.appointmentId);
    if (!target) return;

    setAppointments((prev) =>
      prev.map((a) =>
        a.id === target.id
          ? {
              ...a,
              status: 'RESCHEDULE_PROPOSED',
              rescheduleProposal: {
                proposedDate: input.proposedDate,
                proposedSlot: input.proposedSlot,
                reason: input.reason,
                proposedBy: 'ADMIN',
                proposedAt: nowIso(),
              },
              updatedAt: nowIso(),
            }
          : a
      )
    );

    pushNotification({
      recipientRole: 'patient',
      patientId: target.patientId,
      title: 'Reschedule Proposal Received',
      message: `Clinic Admin proposed ${input.proposedDate} at ${input.proposedSlot}. Reason: ${input.reason}`,
      category: 'reschedule',
    });
    pushAudit(
      'Clinic Admin',
      'Clinic Admin',
      'Proposed Appointment Reschedule',
      `${target.id} -> ${input.proposedDate} ${input.proposedSlot}`
    );
    triggerSync('Reschedule proposal sent to Patient Mobile & Web.');
  };

  const adminDeclineAppointment: DiaCareContextValue['adminDeclineAppointment'] = (
    appointmentId,
    reason
  ) => {
    const target = appointments.find((a) => a.id === appointmentId);
    if (!target) return;
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === appointmentId
          ? { ...a, status: 'DECLINED', declineReason: reason, updatedAt: nowIso() }
          : a
      )
    );
    pushNotification({
      recipientRole: 'patient',
      patientId: target.patientId,
      title: 'Appointment Request Declined',
      message: `Reason: ${reason}`,
      category: 'appointment',
    });
    pushAudit('Clinic Admin', 'Clinic Admin', 'Declined Appointment Request', `${target.id} · ${reason}`);
    triggerSync('Appointment declined with reason; patient notified.');
  };

  const patientRespondReschedule: DiaCareContextValue['patientRespondReschedule'] = (input) => {
    const target = appointments.find((a) => a.id === input.appointmentId);
    if (!target) return;

    if (input.action === 'accept' && target.rescheduleProposal) {
      const ticketCode = target.ticketCode || `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
      const { proposedDate, proposedSlot } = target.rescheduleProposal;
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === target.id
            ? {
                ...a,
                ticketCode,
                confirmedDate: proposedDate,
                confirmedSlot: proposedSlot,
                status: 'CONFIRMED',
                updatedAt: nowIso(),
              }
            : a
        )
      );
      pushNotification({
        recipientRole: 'patient',
        patientId: target.patientId,
        title: `Reschedule Accepted · ${ticketCode}`,
        message: `Confirmed for ${proposedDate} at ${proposedSlot}.`,
        category: 'appointment',
      });
      pushAudit(activePatient.name, 'Patient', 'Accepted Reschedule Proposal', `${ticketCode}`);
      triggerSync(`Patient accepted reschedule — ${ticketCode} confirmed!`);
      return;
    }

    if (input.action === 'decline') {
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === target.id ? { ...a, status: 'CANCELLED', updatedAt: nowIso() } : a
        )
      );
      pushAudit(activePatient.name, 'Patient', 'Declined Reschedule (Cancelled)', target.id);
      triggerSync('Patient declined proposed slot.');
      return;
    }

    if (input.action === 'request_alternate' && input.alternateDate && input.alternateSlot) {
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === target.id
            ? {
                ...a,
                status: 'PATIENT_REQUESTED_ALTERNATE',
                requestedDate: input.alternateDate!,
                requestedSlot: input.alternateSlot!,
                rescheduleProposal: {
                  proposedDate: input.alternateDate!,
                  proposedSlot: input.alternateSlot!,
                  reason: input.note?.trim() || 'Patient requested alternate preferred slot',
                  proposedBy: 'PATIENT',
                  proposedAt: nowIso(),
                },
                updatedAt: nowIso(),
              }
            : a
        )
      );
      pushAudit(
        activePatient.name,
        'Patient',
        'Requested Alternate Slot',
        `${target.id} -> ${input.alternateDate} ${input.alternateSlot}`
      );
      triggerSync('Alternate slot request sent back to Clinic Admin queue.');
    }
  };

  const updateLabSampleStatus: DiaCareContextValue['updateLabSampleStatus'] = (
    appointmentId,
    sampleStatus
  ) => {
    const target = appointments.find((a) => a.id === appointmentId);
    if (!target || !target.labBooking) return;

    setAppointments((prev) =>
      prev.map((a) =>
        a.id === appointmentId && a.labBooking
          ? {
              ...a,
              status:
                sampleStatus === 'CANCELLED'
                  ? 'CANCELLED'
                  : sampleStatus === 'NO_SHOW'
                    ? 'NO_SHOW'
                    : sampleStatus === 'REPORT_COLLECTED'
                      ? 'COMPLETED'
                      : a.status,
              labBooking: {
                ...a.labBooking,
                sampleStatus,
                collectedAt:
                  sampleStatus === 'SAMPLE_COLLECTED' && !a.labBooking.collectedAt
                    ? nowIso()
                    : a.labBooking.collectedAt,
                reportCollectedAt:
                  sampleStatus === 'REPORT_COLLECTED' ? nowIso() : a.labBooking.reportCollectedAt,
              },
              updatedAt: nowIso(),
            }
          : a
      )
    );

    const statusLabel = sampleStatus.replace(/_/g, ' ');
    const customMsg =
      sampleStatus === 'REPORT_READY'
        ? `Your report for ${target.labBooking.testName} is READY! Please visit the lab desk to collect it and save a photo copy in Medical Records.`
        : sampleStatus === 'REPORT_COLLECTED'
          ? `Report marked Collected. Reminder: Please capture a photo of your physical report in Medical Records.`
          : `${target.labBooking.testName} status updated to ${statusLabel}.`;

    pushNotification({
      recipientRole: 'patient',
      patientId: target.patientId,
      title: `Lab Update · ${statusLabel}`,
      message: customMsg,
      category: sampleStatus === 'REPORT_COLLECTED' ? 'reminder' : 'lab',
    });
    pushAudit(
      'DiaCare Lab Staff',
      'Clinic Admin',
      `Updated Sample Status to ${sampleStatus}`,
      target.ticketCode || target.id
    );
    triggerSync(`Sample status updated to ${statusLabel} — patient notified.`);
  };

  const attachVerifiedLabReport: DiaCareContextValue['attachVerifiedLabReport'] = (input) => {
    const target = appointments.find((a) => a.id === input.appointmentId);
    if (!target || !target.labBooking) return;

    const docId = `doc-lab-${Date.now().toString().slice(-4)}`;
    const newDoc: MedicalDocument = {
      id: docId,
      patientId: target.patientId,
      uploadedBy: 'DiaCare Laboratory (Verified)',
      category: 'Lab Report',
      title: input.reportTitle.trim() || `${target.labBooking.testName} — Verified Report`,
      fileName: `${target.patientId.toLowerCase()}_${target.ticketCode || 'lab'}_report.pdf`,
      mimeType: 'application/pdf',
      sizeLabel: '920 KB',
      documentDate: new Date().toISOString().slice(0, 10),
      uploadedAt: nowIso(),
      verifiedByClinic: true,
      summary: input.summary.trim(),
      labMetrics: [
        { parameter: 'HbA1c (HPLC)', value: '6.7', unit: '%', reference: '< 7.0%' },
        { parameter: 'Fasting Blood Glucose', value: '110', unit: 'mg/dL', reference: '80 – 130 mg/dL' },
      ],
    };

    setDocuments((prev) => [newDoc, ...prev]);
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === target.id && a.labBooking
          ? {
              ...a,
              labBooking: {
                ...a.labBooking,
                sampleStatus: 'REPORT_READY',
                reportDocumentId: docId,
              },
              updatedAt: nowIso(),
            }
          : a
      )
    );

    pushNotification({
      recipientRole: 'patient',
      patientId: target.patientId,
      title: `Report Ready · ${target.ticketCode || target.id}`,
      message: `${newDoc.title} is ready! Collect your physical copy and save a photo backup in Medical Records.`,
      category: 'lab',
    });
    pushAudit(
      'DiaCare Lab Staff',
      'Clinic Admin',
      'Attached Verified Lab Report',
      `${docId} -> ${target.patientId}`
    );
    triggerSync('Verified lab report published & Patient notified (Report Ready).');
  };

  const uploadMedicalDocument: DiaCareContextValue['uploadMedicalDocument'] = (input) => {
    const newDoc: MedicalDocument = {
      id: `doc-rec-${Date.now().toString().slice(-4)}`,
      patientId: input.patientId,
      uploadedBy: input.uploadedBy,
      category: input.category,
      title: input.title.trim(),
      fileName: input.fileName.trim() || 'uploaded_photo.jpg',
      mimeType: input.imageDataUrl ? 'image/jpeg' : 'application/pdf',
      sizeLabel: '1.1 MB',
      documentDate: input.documentDate,
      uploadedAt: nowIso(),
      verifiedByClinic: false,
      summary: input.summary.trim() || 'Patient-captured photo record',
      imageDataUrl: input.imageDataUrl,
      prescriptionRows: input.prescriptionRows,
      labMetrics: input.labMetrics,
    };
    setDocuments((prev) => [newDoc, ...prev]);
    pushAudit(
      input.uploadedBy,
      'Patient',
      `Uploaded ${input.category}`,
      `${newDoc.title} (${input.patientId})`
    );
    triggerSync(`${input.category} saved to Medical Records.`);
  };

  const saveConsultationRecord: DiaCareContextValue['saveConsultationRecord'] = (input) => {
    const doctor = doctors.find((d) => d.id === input.doctorId) || doctors[0];
    const newCons: ConsultationRecord = {
      id: `cons-${Date.now().toString().slice(-4)}`,
      appointmentId: input.appointmentId,
      patientId: input.patientId,
      doctorId: doctor.id,
      doctorName: doctor.name,
      visitDate: new Date().toISOString().slice(0, 10),
      purpose: input.purpose,
      notes: input.notes.trim(),
      diagnosis: input.diagnosis.trim(),
      carePlan: input.carePlan.trim(),
      prescription: input.prescription.trim(),
      prescriptionRows: input.prescriptionRows,
      nextReviewDate: input.nextReviewDate,
      signedAt: nowIso(),
    };

    setConsultations((prev) => [newCons, ...prev]);
    if (input.nextReviewDate) {
      setPatients((prev) =>
        prev.map((p) =>
          p.id === input.patientId ? { ...p, nextReviewDate: input.nextReviewDate } : p
        )
      );
    }
    if (input.appointmentId) {
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === input.appointmentId ? { ...a, status: 'COMPLETED', updatedAt: nowIso() } : a
        )
      );
    }

    pushNotification({
      recipientRole: 'patient',
      patientId: input.patientId,
      title: `Consultation & Prescription Updated · ${doctor.name}`,
      message: `${
        input.nextReviewDate ? `Next review: ${input.nextReviewDate}. ` : ''
      }Please save a photo copy of your prescription in Medical Records.`,
      category: 'clinical',
    });
    pushAudit(
      doctor.name,
      'Doctor',
      'Signed Consultation & Next Review Date',
      `Patient ${input.patientId}`
    );
    triggerSync(`Consultation saved by ${doctor.name} — synced to Patient Visit History.`);
  };

  const updatePatientNextReview: DiaCareContextValue['updatePatientNextReview'] = (
    patientId,
    nextReviewDate
  ) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, nextReviewDate } : p))
    );
    const doc = doctors.find((d) => d.id === (loggedInDoctorId || activeDoctorId)) || doctors[0];
    pushNotification({
      recipientRole: 'patient',
      patientId,
      title: `Next Review Date Updated`,
      message: `${doc.name} scheduled your next follow-up review for ${nextReviewDate}.`,
      category: 'clinical',
    });
    pushAudit(doc.name, 'Doctor', 'Updated Next Review Date', `${patientId} -> ${nextReviewDate}`);
    triggerSync(`Next review date updated to ${nextReviewDate} for ${patientId}.`);
  };

  const purchaseEbookSimulated: DiaCareContextValue['purchaseEbookSimulated'] = (ebookId) => {
    const book = ebooks.find((b) => b.id === ebookId);
    if (!book) return { ok: false };
    const alreadyOwned = orders.some(
      (o) => o.patientId === activePatient.id && o.itemType === 'EBOOK' && o.itemId === ebookId
    );
    if (alreadyOwned) return { ok: true };

    const order: DemoOrder = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      patientId: activePatient.id,
      patientName: activePatient.name,
      itemType: 'EBOOK',
      itemId: book.id,
      itemTitle: book.title,
      amountInr: book.priceInr,
      status: 'SIMULATED_PAID',
      createdAt: nowIso(),
    };
    setOrders((prev) => [order, ...prev]);
    pushNotification({
      recipientRole: 'patient',
      patientId: activePatient.id,
      title: `E-Book Unlocked · ${book.title}`,
      message: `Added to My Library (${order.id}). You can bookmark pages while reading.`,
      category: 'commerce',
    });
    pushAudit(
      activePatient.name,
      'Patient',
      'Purchased E-Book (Simulated)',
      `${book.title} · ₹${book.priceInr}`
    );
    triggerSync(`E-Book "${book.title}" unlocked in My Library.`);
    return { ok: true };
  };

  const saveEbookBookmark: DiaCareContextValue['saveEbookBookmark'] = (ebookId, page) => {
    const updatedAt = nowIso();
    setBookmarks((prev) => {
      const exists = prev.some(
        (b) => b.patientId === activePatient.id && b.ebookId === ebookId
      );
      if (exists) {
        return prev.map((b) =>
          b.patientId === activePatient.id && b.ebookId === ebookId
            ? { ...b, page, updatedAt }
            : b
        );
      }
      return [...prev, { patientId: activePatient.id, ebookId, page, updatedAt }];
    });
    triggerSync(`Bookmark saved at Page ${page}.`);
  };

  const enrollFreeCourse: DiaCareContextValue['enrollFreeCourse'] = (courseId) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;
    const exists = enrollments.some(
      (e) => e.patientId === activePatient.id && e.courseId === courseId
    );
    if (exists) return;

    setEnrollments((prev) => [
      {
        courseId,
        patientId: activePatient.id,
        enrolledAt: nowIso(),
        completedLessonIds: [],
        lessonProgressSeconds: {},
        lastLessonId: course.modules[0]?.lessons[0]?.id,
      },
      ...prev,
    ]);
    pushNotification({
      recipientRole: 'patient',
      patientId: activePatient.id,
      title: `Added to My Courses · ${course.title}`,
      message: 'Free course unlocked in My Courses / My Videos.',
      category: 'commerce',
    });
    pushAudit(activePatient.name, 'Patient', 'Enrolled in Free Course', course.title);
    triggerSync(`Enrolled in "${course.title}" — added to My Courses.`);
  };

  const purchasePaidCourseSimulated: DiaCareContextValue['purchasePaidCourseSimulated'] = (
    courseId
  ) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;
    const order: DemoOrder = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      patientId: activePatient.id,
      patientName: activePatient.name,
      itemType: 'COURSE',
      itemId: course.id,
      itemTitle: course.title,
      amountInr: course.priceInr,
      status: 'SIMULATED_PAID',
      createdAt: nowIso(),
    };
    setOrders((prev) => [order, ...prev]);
    setEnrollments((prev) => {
      if (prev.some((e) => e.patientId === activePatient.id && e.courseId === courseId)) {
        return prev;
      }
      return [
        {
          courseId,
          patientId: activePatient.id,
          enrolledAt: nowIso(),
          completedLessonIds: [],
          lessonProgressSeconds: {},
          lastLessonId: course.modules[0]?.lessons[0]?.id,
        },
        ...prev,
      ];
    });
    pushNotification({
      recipientRole: 'patient',
      patientId: activePatient.id,
      title: `Course Unlocked · ${course.title}`,
      message: `Added to My Courses (${order.id}).`,
      category: 'commerce',
    });
    pushAudit(
      activePatient.name,
      'Patient',
      'Purchased Paid Course (Simulated)',
      `${course.title} · ₹${course.priceInr}`
    );
    triggerSync(`Course "${course.title}" purchased & unlocked in My Courses.`);
  };

  const updateLessonWatchTime: DiaCareContextValue['updateLessonWatchTime'] = (
    courseId,
    lessonId,
    seconds
  ) => {
    setEnrollments((prev) =>
      prev.map((e) => {
        if (e.patientId !== activePatient.id || e.courseId !== courseId) return e;
        return {
          ...e,
          lastLessonId: lessonId,
          lessonProgressSeconds: {
            ...e.lessonProgressSeconds,
            [lessonId]: Math.max(0, Math.floor(seconds)),
          },
        };
      })
    );
  };

  const toggleLessonComplete: DiaCareContextValue['toggleLessonComplete'] = (
    courseId,
    lessonId
  ) => {
    setEnrollments((prev) =>
      prev.map((e) => {
        if (e.patientId !== activePatient.id || e.courseId !== courseId) return e;
        const has = e.completedLessonIds.includes(lessonId);
        return {
          ...e,
          completedLessonIds: has
            ? e.completedLessonIds.filter((id) => id !== lessonId)
            : [...e.completedLessonIds, lessonId],
        };
      })
    );
  };

  const markPatientNotificationsRead = () => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.recipientRole === 'patient' && n.patientId === activePatient.id ? { ...n, read: true } : n
      )
    );
  };

  const sendPhotoReminderToPatient = (patientId: string) => {
    pushNotification({
      recipientRole: 'patient',
      patientId,
      title: 'Action Required: Save Photo of Lab Report / Prescription',
      message:
        'You have not uploaded a photo copy of your latest report or prescription. Please open Medical Records to capture and save it.',
      category: 'reminder',
    });
    triggerSync(`Photo backup reminder sent to ${patientId}.`);
  };

  const toggleDoctorLeave = (doctorId: string) => {
    setDoctors((prev) =>
      prev.map((d) => (d.id === doctorId ? { ...d, onLeave: !d.onLeave } : d))
    );
    pushAudit('Super Admin', 'Super Admin', 'Toggled Doctor Availability', doctorId);
  };

  const updateLabTemplatePrep = (templateId: string, prep: string) => {
    setLabTemplates((prev) =>
      prev.map((t) => (t.id === templateId ? { ...t, defaultPrepInstructions: prep } : t))
    );
    pushAudit('Super Admin', 'Super Admin', 'Updated Lab Preparation Protocol', templateId);
    triggerSync('Clinic lab preparation template updated.');
  };

  // Super Admin Registrations & Publishers
  const superAdminAddBranch: DiaCareContextValue['superAdminAddBranch'] = (input) => {
    const newBranch: ClinicBranch = {
      id: `clinic-${Date.now().toString().slice(-4)}`,
      name: input.name.trim(),
      address: input.address.trim(),
      labHours: input.hasLab
        ? '07:00 AM – 01:00 PM (Sample Collection) · 09:00 AM – 07:00 PM (Consultations)'
        : '09:00 AM – 07:00 PM (Consultations Only — No In-House Lab)',
      earlyMorningSlots: ['07:00 AM', '07:30 AM', '08:00 AM'],
      standardSlots: ['09:30 AM', '10:30 AM', '11:30 AM', '04:00 PM', '05:30 PM'],
      hasLab: input.hasLab,
      adminUsername: input.adminUsername.trim(),
      adminPassword: input.adminPassword.trim(),
      labUsername: input.hasLab ? input.labUsername?.trim() || undefined : undefined,
      labPassword: input.hasLab ? input.labPassword?.trim() || undefined : undefined,
      active: true,
    };
    setClinics((prev) => [...prev, newBranch]);
    pushAudit(
      'Super Admin',
      'Super Admin',
      `Registered Branch (${input.hasLab ? 'With Lab' : 'Consultations Only'})`,
      `${newBranch.name} · Admin: ${newBranch.adminUsername}`
    );
    triggerSync(`Branch "${newBranch.name}" registered with Admin credentials.`);
    return newBranch;
  };

  const superAdminAddDoctor: DiaCareContextValue['superAdminAddDoctor'] = (input) => {
    const newDoc: DoctorProfile = {
      id: `doc-${Date.now().toString().slice(-4)}`,
      name: input.name.trim(),
      specialty: input.specialty.trim(),
      qualification: input.qualification.trim() || 'MD (Diabetology)',
      clinicId: input.clinicId,
      username: input.username.trim(),
      password: input.password.trim(),
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      slots: ['09:30 AM', '10:30 AM', '11:30 AM', '04:00 PM'],
      onLeave: false,
    };
    setDoctors((prev) => [...prev, newDoc]);
    pushAudit(
      'Super Admin',
      'Super Admin',
      'Registered Branch Doctor & Credentials',
      `${newDoc.name} (${newDoc.username})`
    );
    triggerSync(`Doctor ${newDoc.name} registered with login "${newDoc.username}".`);
    return newDoc;
  };

  const superAdminAddEbook: DiaCareContextValue['superAdminAddEbook'] = (input) => {
    const newBook: Ebook = {
      id: `book-${Date.now().toString().slice(-4)}`,
      title: input.title.trim(),
      author: input.author.trim() || 'DiaCare Clinical Team',
      pages: input.pagesContent.length,
      priceInr: input.priceInr,
      summary: input.summary.trim(),
      coverImage: EBOOK_COVER_IMAGE,
      pdfFileName: input.pdfFileName.trim() || 'diacare_ebook.pdf',
      publishDate: input.publishDate,
      published: true,
      sampleChapter: input.pagesContent[0] || input.summary,
      pagesContent: input.pagesContent,
    };
    setEbooks((prev) => [newBook, ...prev]);
    pushAudit(
      'Super Admin',
      'Super Admin',
      'Uploaded & Published New E-Book',
      `${newBook.title} · ₹${newBook.priceInr}`
    );
    triggerSync(`E-Book "${newBook.title}" published live to Patient App & Web.`);
    return newBook;
  };

  const superAdminAddCourse: DiaCareContextValue['superAdminAddCourse'] = (input) => {
    const newCourse: Course = {
      id: `course-${Date.now().toString().slice(-4)}`,
      title: input.title.trim(),
      instructor: input.instructor.trim() || 'DiaCare Faculty',
      isFree: input.isFree,
      priceInr: input.isFree ? 0 : input.priceInr,
      totalMinutes: input.lessonMinutes,
      thumbnailImage: COURSE_THUMB_IMAGE,
      uploadedDate: input.uploadedDate,
      videoFileName: input.videoFileName.trim() || 'course_lesson.mp4',
      description: input.description.trim(),
      published: true,
      modules: [
        {
          id: `mod-${Date.now().toString().slice(-4)}`,
          title: 'Module 1: Recorded Session',
          lessons: [
            {
              id: `les-${Date.now().toString().slice(-4)}`,
              title: input.lessonTitle.trim() || input.title.trim(),
              durationMinutes: input.lessonMinutes,
              durationSeconds: input.lessonMinutes * 60,
              videoFileName: input.videoFileName.trim() || 'course_lesson.mp4',
              summary: input.description.trim(),
              keyTakeaways: ['Watch recorded video module and resume anytime.'],
            },
          ],
        },
      ],
    };
    setCourses((prev) => [newCourse, ...prev]);
    pushAudit(
      'Super Admin',
      'Super Admin',
      'Uploaded & Published Recorded Video Course',
      `${newCourse.title} · ${newCourse.isFree ? 'Free' : `₹${newCourse.priceInr}`}`
    );
    triggerSync(`Video course "${newCourse.title}" published live to Patient App & Web.`);
    return newCourse;
  };

  const toggleEbookPublished = (ebookId: string) => {
    setEbooks((prev) =>
      prev.map((b) => (b.id === ebookId ? { ...b, published: !b.published } : b))
    );
  };

  const toggleCoursePublished = (courseId: string) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, published: !c.published } : c))
    );
  };

  const resetDemoState = () => {
    setClinics(SEED_CLINICS);
    setDoctors(SEED_DOCTORS);
    setPatients(SEED_PATIENTS);
    setActivePatientId(SEED_PATIENTS[0].id);
    setPatientAuthenticated(true);
    setLoggedInAdminBranchId(SEED_CLINICS[0].id);
    setLoggedInDoctorId(SEED_DOCTORS[0].id);
    setActiveDoctorId(SEED_DOCTORS[0].id);
    setLabTemplates(SEED_LAB_TEMPLATES);
    setAppointments(SEED_APPOINTMENTS);
    setDocuments(SEED_DOCUMENTS);
    setConsultations(SEED_CONSULTATIONS);
    setNotifications(SEED_NOTIFICATIONS);
    setEbooks(SEED_EBOOKS);
    setBookmarks(SEED_BOOKMARKS);
    setCourses(SEED_COURSES);
    setEnrollments(SEED_ENROLLMENTS);
    setOrders(SEED_ORDERS);
    setAuditEvents(SEED_AUDIT_EVENTS);
    setLastSyncBanner('Demo workspace reset to initial clinic seed state.');
  };

  return (
    <DiaCareContext.Provider
      value={{
        clinics,
        doctors,
        patients,
        activePatient,
        isPatientAuthenticated,
        loggedInAdminBranchId,
        loggedInDoctorId,
        activeDoctorId,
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
        auditEvents,
        lastSyncBanner,
        loginPatient,
        logoutPatient,
        changePatientPassword,
        setActivePatientId,
        updatePatientConsent,
        loginAdmin,
        logoutAdmin,
        changeAdminPassword,
        adminRegisterPatient,
        loginDoctor,
        logoutDoctor,
        changeDoctorPassword,
        setActiveDoctorId,
        createAppointmentRequest,
        adminConfirmAppointment,
        adminProposeReschedule,
        adminDeclineAppointment,
        patientRespondReschedule,
        updateLabSampleStatus,
        attachVerifiedLabReport,
        uploadMedicalDocument,
        saveConsultationRecord,
        updatePatientNextReview,
        purchaseEbookSimulated,
        saveEbookBookmark,
        enrollFreeCourse,
        purchasePaidCourseSimulated,
        updateLessonWatchTime,
        toggleLessonComplete,
        markPatientNotificationsRead,
        sendPhotoReminderToPatient,
        toggleDoctorLeave,
        updateLabTemplatePrep,
        superAdminAddBranch,
        superAdminAddDoctor,
        superAdminAddEbook,
        superAdminAddCourse,
        toggleEbookPublished,
        toggleCoursePublished,
        resetDemoState,
        dismissSyncBanner: () => setLastSyncBanner(null),
      }}
    >
      {children}
    </DiaCareContext.Provider>
  );
}

export function useDiaCare() {
  const ctx = useContext(DiaCareContext);
  if (!ctx) throw new Error('useDiaCare must be used inside DiaCareProvider');
  return ctx;
}
