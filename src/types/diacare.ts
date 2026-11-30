export type PreviewMode = 'dual' | 'mobile' | 'web';
export type WebPortalTab = 'patient-web' | 'admin' | 'doctor' | 'super-admin';

export type AppointmentPurpose =
  | 'CONSULTATION'
  | 'BLOOD_TEST'
  | 'EXISTING_REPORT_REVIEW';

export type AppointmentStatus =
  | 'REQUESTED'
  | 'UNDER_REVIEW'
  | 'RESCHEDULE_PROPOSED'
  | 'PATIENT_ACCEPTED'
  | 'PATIENT_REQUESTED_ALTERNATE'
  | 'CONFIRMED'
  | 'DECLINED'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'NO_SHOW';

export type TestTiming = 'FASTING' | 'POST_MEAL_PP' | 'OTHER';

export type SampleStatus =
  | 'SCHEDULED'
  | 'ARRIVED'
  | 'SAMPLE_COLLECTED'
  | 'PROCESSING'
  | 'REPORT_READY'
  | 'REPORT_COLLECTED'
  | 'CANCELLED'
  | 'NO_SHOW';

export type DocumentCategory = 'Prescription' | 'Lab Report' | 'Scan' | 'PDF';

export interface PrescriptionRow {
  medicine: string;
  dosage: string;
  duration: string;
  instructions: string;
}

export interface LabMetricRow {
  parameter: string;
  value: string;
  unit: string;
  reference: string;
}

export interface ClinicBranch {
  id: string;
  name: string;
  address: string;
  labHours: string;
  earlyMorningSlots: string[];
  standardSlots: string[];
  hasLab: boolean;
  adminUsername: string;
  adminPassword: string;
  labUsername?: string;
  labPassword?: string;
  lastPasswordUpdatedAt?: string;
  active: boolean;
}

export interface DoctorProfile {
  id: string;
  name: string;
  specialty: string;
  qualification: string;
  clinicId: string;
  username: string;
  password: string;
  lastPasswordUpdatedAt?: string;
  availableDays: string[];
  slots: string[];
  onLeave: boolean;
}

export interface PatientProfile {
  id: string; // e.g. DC-2026-0418
  password: string;
  lastPasswordUpdatedAt?: string;
  name: string;
  email: string;
  phone: string;
  dob: string;
  bloodGroup: string;
  diabetesType: string;
  clinicId: string;
  nextReviewDate?: string;
  consentShareWithDoctors: boolean;
  consentLabNotifications: boolean;
  consentDigitalRecords: boolean;
  registeredAt: string;
}

export interface LabTestTemplate {
  id: string;
  name: string;
  timing: TestTiming;
  defaultPrepInstructions: string;
  sampleType: string;
  turnaroundHours: number;
  feeInr: number;
  active: boolean;
}

export interface LabBookingDetails {
  testName: string;
  testTiming: TestTiming;
  preparationInstructions?: string;
  bringPriorReportsReminder?: boolean;
  sampleStatus?: SampleStatus;
  collectedAt?: string;
  reportCollectedAt?: string;
  reportDocumentId?: string;
}

export interface RescheduleProposal {
  proposedDate: string;
  proposedSlot: string;
  reason: string;
  proposedBy: 'ADMIN' | 'PATIENT';
  proposedAt: string;
}

export interface Appointment {
  id: string;
  ticketCode?: string;
  patientId: string;
  clinicId: string;
  purpose: AppointmentPurpose;
  requestedDate: string;
  requestedSlot: string;
  confirmedDate?: string;
  confirmedSlot?: string;
  doctorId?: string;
  labServiceId?: string;
  status: AppointmentStatus;
  notes?: string;
  declineReason?: string;
  rescheduleProposal?: RescheduleProposal;
  labBooking?: LabBookingDetails;
  createdAt: string;
  updatedAt: string;
}

export interface MedicalDocument {
  id: string;
  patientId: string;
  uploadedBy: string;
  category: DocumentCategory;
  title: string;
  fileName: string;
  mimeType: string;
  sizeLabel: string;
  documentDate: string;
  uploadedAt: string;
  verifiedByClinic: boolean;
  summary: string;
  imageDataUrl?: string;
  prescriptionRows?: PrescriptionRow[];
  labMetrics?: LabMetricRow[];
}

export interface ConsultationRecord {
  id: string;
  appointmentId?: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  visitDate: string;
  purpose: AppointmentPurpose;
  notes: string;
  diagnosis: string;
  carePlan: string;
  prescription: string;
  prescriptionRows?: PrescriptionRow[];
  nextReviewDate?: string;
  signedAt: string;
}

export interface NotificationItem {
  id: string;
  recipientRole: 'patient' | 'admin' | 'doctor';
  patientId?: string;
  title: string;
  message: string;
  category: 'appointment' | 'lab' | 'reschedule' | 'commerce' | 'clinical' | 'reminder';
  createdAt: string;
  read: boolean;
}

export interface Ebook {
  id: string;
  title: string;
  author: string;
  pages: number;
  priceInr: number;
  summary: string;
  coverImage?: string;
  pdfFileName: string;
  publishDate: string;
  published: boolean;
  sampleChapter: string;
  pagesContent: string[];
}

export interface BookBookmark {
  patientId: string;
  ebookId: string;
  page: number; // 1-indexed
  updatedAt: string;
}

export interface CourseLesson {
  id: string;
  title: string;
  durationMinutes: number;
  durationSeconds: number;
  summary: string;
  keyTakeaways: string[];
  videoFileName?: string;
}

export interface CourseModule {
  id: string;
  title: string;
  lessons: CourseLesson[];
}

export interface Course {
  id: string;
  title: string;
  instructor: string;
  isFree: boolean;
  priceInr: number;
  totalMinutes: number;
  thumbnailImage?: string;
  uploadedDate: string;
  videoFileName?: string;
  description: string;
  published: boolean;
  modules: CourseModule[];
}

export interface Enrollment {
  courseId: string;
  patientId: string;
  enrolledAt: string;
  completedLessonIds: string[];
  lessonProgressSeconds: Record<string, number>;
  lastLessonId?: string;
}

export interface DemoOrder {
  id: string;
  patientId: string;
  patientName: string;
  itemType: 'EBOOK' | 'COURSE';
  itemId: string;
  itemTitle: string;
  amountInr: number;
  status: 'SIMULATED_PAID';
  createdAt: string;
}

export interface AuditEvent {
  id: string;
  actor: string;
  role: 'Patient' | 'Clinic Admin' | 'Doctor' | 'Super Admin';
  action: string;
  target: string;
  timestamp: string;
}
