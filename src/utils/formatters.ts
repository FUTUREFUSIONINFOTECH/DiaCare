import {
  AppointmentPurpose,
  AppointmentStatus,
  SampleStatus,
  TestTiming,
} from '../types/diacare';

export function formatPurpose(purpose: AppointmentPurpose): string {
  switch (purpose) {
    case 'CONSULTATION':
      return 'Doctor Consultation';
    case 'BLOOD_TEST':
      return 'Blood Test (Clinic Lab)';
    case 'EXISTING_REPORT_REVIEW':
      return 'Existing Report Review';
  }
}

export function formatTiming(timing: TestTiming): string {
  switch (timing) {
    case 'FASTING':
      return 'Fasting blood test';
    case 'POST_MEAL_PP':
      return 'Post-meal (PP) blood test';
    case 'OTHER':
      return 'Other / test as advised';
  }
}

export function formatStatusLabel(status: AppointmentStatus): string {
  switch (status) {
    case 'REQUESTED':
      return 'Requested';
    case 'UNDER_REVIEW':
      return 'Under Review';
    case 'RESCHEDULE_PROPOSED':
      return 'Reschedule Proposed';
    case 'PATIENT_ACCEPTED':
      return 'Patient Accepted';
    case 'PATIENT_REQUESTED_ALTERNATE':
      return 'Alternate Requested';
    case 'CONFIRMED':
      return 'Confirmed';
    case 'DECLINED':
      return 'Declined';
    case 'CANCELLED':
      return 'Cancelled';
    case 'COMPLETED':
      return 'Completed';
    case 'NO_SHOW':
      return 'No-show';
  }
}

export function getStatusTextClass(status: AppointmentStatus): string {
  switch (status) {
    case 'CONFIRMED':
    case 'COMPLETED':
    case 'PATIENT_ACCEPTED':
      return 'text-emerald-700';
    case 'RESCHEDULE_PROPOSED':
    case 'PATIENT_REQUESTED_ALTERNATE':
    case 'UNDER_REVIEW':
    case 'REQUESTED':
      return 'text-amber-700';
    case 'DECLINED':
    case 'CANCELLED':
    case 'NO_SHOW':
      return 'text-rose-700';
  }
}

export function formatSampleStatus(status: SampleStatus): string {
  switch (status) {
    case 'SCHEDULED':
      return 'Scheduled';
    case 'ARRIVED':
      return 'Arrived';
    case 'SAMPLE_COLLECTED':
      return 'Sample Collected';
    case 'PROCESSING':
      return 'Processing';
    case 'REPORT_READY':
      return 'Report Ready';
    case 'REPORT_COLLECTED':
      return 'Report Collected';
    case 'CANCELLED':
      return 'Cancelled';
    case 'NO_SHOW':
      return 'No-show';
  }
}

export function formatDateTimeShort(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function formatSecondsToMMSS(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
