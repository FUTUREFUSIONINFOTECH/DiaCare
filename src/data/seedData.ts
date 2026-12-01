import {
  Appointment,
  AuditEvent,
  BookBookmark,
  ClinicBranch,
  ConsultationRecord,
  Course,
  DemoOrder,
  DoctorProfile,
  Ebook,
  Enrollment,
  LabTestTemplate,
  MedicalDocument,
  NotificationItem,
  PatientProfile,
} from '../types/diacare';

// Import images so Vite can resolve, fingerprint, and bundle them for production.
// Keep these files in: src/assets/images/
import clinicHeroImage from '../assets/images/diacare_clinic_hero_1796010752178.jpg';
import ebookCoverImage from '../assets/images/ebook_glucose_guide_1796010752309.jpg';
import courseThumbImage from '../assets/images/course_nutrition_thumb_1796010752666.jpg';

export const CLINIC_HERO_IMAGE = clinicHeroImage;
export const EBOOK_COVER_IMAGE = ebookCoverImage;
export const COURSE_THUMB_IMAGE = courseThumbImage;

export const SEED_CLINICS: ClinicBranch[] = [
  {
    id: 'clinic-indiranagar',
    name: 'DiaCare Central — Indiranagar',
    address: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038',
    labHours: '06:30 AM – 01:00 PM (Sample Collection) · 08:00 AM – 07:30 PM (Consultations)',
    earlyMorningSlots: ['06:30 AM', '07:00 AM', '07:30 AM', '08:00 AM'],
    standardSlots: ['08:30 AM', '09:30 AM', '10:30 AM', '11:30 AM', '04:00 PM', '05:30 PM'],
    hasLab: true,
    adminUsername: 'admin.indiranagar',
    adminPassword: 'clinic123',
    labUsername: 'lab.indiranagar',
    labPassword: 'lab123',
    active: true,
  },
  {
    id: 'clinic-jayanagar',
    name: 'DiaCare South — Jayanagar',
    address: '11th Main Road, 4th Block, Jayanagar, Bengaluru 560011',
    labHours: '09:00 AM – 07:00 PM (Consultations Only)',
    earlyMorningSlots: ['07:00 AM', '07:30 AM', '08:00 AM'],
    standardSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '03:30 PM', '05:00 PM'],
    hasLab: false,
    adminUsername: 'admin.jayanagar',
    adminPassword: 'clinic123',
    active: true,
  },
];

export const SEED_DOCTORS: DoctorProfile[] = [
  {
    id: 'doc-rao',
    name: 'Dr. Kavita Rao',
    specialty: 'Senior Endocrinologist',
    qualification: 'MD, DM (Endocrinology)',
    clinicId: 'clinic-indiranagar',
    username: 'dr.rao',
    password: 'doctor123',
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    slots: ['09:30 AM', '10:30 AM', '11:30 AM', '04:00 PM', '05:30 PM'],
    onLeave: false,
  },
  {
    id: 'doc-menon',
    name: 'Dr. Vikram Menon',
    specialty: 'Consultant Diabetologist',
    qualification: 'MD (Internal Medicine), Fellowship in Diabetology',
    clinicId: 'clinic-indiranagar',
    username: 'dr.menon',
    password: 'doctor123',
    availableDays: ['Mon', 'Wed', 'Thu', 'Fri', 'Sat'],
    slots: ['08:30 AM', '10:30 AM', '04:00 PM', '05:30 PM'],
    onLeave: false,
  },
];

export const SEED_PATIENTS: PatientProfile[] = [
  {
    id: 'DC-2026-0418',
    password: 'patient123',
    name: 'Ananya Sharma',
    email: 'ananya.sharma@example.in',
    phone: '+91 98450 21490',
    dob: '1988-06-14',
    bloodGroup: 'B+',
    diabetesType: 'Type 2 Diabetes · Managed',
    clinicId: 'clinic-indiranagar',
    nextReviewDate: '2026-12-18',
    consentShareWithDoctors: true,
    consentLabNotifications: true,
    consentDigitalRecords: true,
    registeredAt: '2026-03-10T09:15:00Z',
  },
  {
    id: 'DC-2026-0392',
    password: 'patient123',
    name: 'Rajesh Nair',
    email: 'rajesh.nair@example.in',
    phone: '+91 99001 77312',
    dob: '1975-11-02',
    bloodGroup: 'O+',
    diabetesType: 'Prediabetes · Lifestyle & Monitoring',
    clinicId: 'clinic-indiranagar',
    nextReviewDate: '2026-12-10',
    consentShareWithDoctors: true,
    consentLabNotifications: true,
    consentDigitalRecords: true,
    registeredAt: '2026-01-22T11:30:00Z',
  },
];

export const SEED_LAB_TEMPLATES: LabTestTemplate[] = [
  {
    id: 'lab-fbs',
    name: 'Fasting Blood Sugar (FBS)',
    timing: 'FASTING',
    defaultPrepInstructions:
      'Clinic Lab Protocol: Overnight fast required prior to morning sample collection; plain water is permitted. Arrive 10 minutes before slot and carry morning medication list.',
    sampleType: 'Venous Plasma (Fluoride)',
    turnaroundHours: 4,
    feeInr: 220,
    active: true,
  },
  {
    id: 'lab-ppbs',
    name: 'Post-Meal (PP) Blood Sugar',
    timing: 'POST_MEAL_PP',
    defaultPrepInstructions:
      'Clinic Lab Protocol: Complete your usual morning meal and note the exact start time. Arrive at the collection desk 15 minutes before the 2-hour post-meal window as instructed by your clinician.',
    sampleType: 'Venous Plasma (Fluoride)',
    turnaroundHours: 4,
    feeInr: 220,
    active: true,
  },
  {
    id: 'lab-hba1c',
    name: 'HbA1c (Glycated Hemoglobin)',
    timing: 'OTHER',
    defaultPrepInstructions:
      'Clinic Lab Protocol: Fasting is not required for standalone HbA1c. Stay well hydrated and bring any prior HbA1c reports from the last 6 months for trend comparison.',
    sampleType: 'EDTA Whole Blood',
    turnaroundHours: 6,
    feeInr: 550,
    active: true,
  },
  {
    id: 'lab-lipid',
    name: 'Comprehensive Diabetic Panel (FBS + HbA1c + Lipid)',
    timing: 'FASTING',
    defaultPrepInstructions:
      'Clinic Lab Protocol: Requires fasting status as advised on your requisition; plain water is encouraged. Avoid strenuous exercise and alcohol for 24 hours prior to visit.',
    sampleType: 'Venous Serum & EDTA',
    turnaroundHours: 8,
    feeInr: 1450,
    active: true,
  },
];

export const SEED_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-101',
    patientId: 'DC-2026-0418',
    clinicId: 'clinic-indiranagar',
    purpose: 'BLOOD_TEST',
    requestedDate: '2026-12-02',
    requestedSlot: '07:00 AM',
    status: 'REQUESTED',
    notes: 'Doctor asked for quarterly fasting sugar and lipid check.',
    labBooking: {
      testName: 'Comprehensive Diabetic Panel (FBS + HbA1c + Lipid)',
      testTiming: 'FASTING',
      sampleStatus: 'SCHEDULED',
    },
    createdAt: '2026-11-29T18:10:00Z',
    updatedAt: '2026-11-29T18:10:00Z',
  },
  {
    id: 'apt-102',
    patientId: 'DC-2026-0418',
    clinicId: 'clinic-indiranagar',
    purpose: 'CONSULTATION',
    requestedDate: '2026-12-03',
    requestedSlot: '10:30 AM',
    doctorId: 'doc-rao',
    status: 'RESCHEDULE_PROPOSED',
    notes: 'Quarterly medication review and CGM trend check.',
    rescheduleProposal: {
      proposedDate: '2026-12-03',
      proposedSlot: '11:30 AM',
      reason: 'Dr. Kavita Rao has an inpatient round at 10:30 AM; 11:30 AM slot is reserved for your review.',
      proposedBy: 'ADMIN',
      proposedAt: '2026-11-29T18:35:00Z',
    },
    createdAt: '2026-11-29T16:20:00Z',
    updatedAt: '2026-11-29T18:35:00Z',
  },
  {
    id: 'apt-103',
    ticketCode: 'TKT-8419',
    patientId: 'DC-2026-0418',
    clinicId: 'clinic-indiranagar',
    purpose: 'BLOOD_TEST',
    requestedDate: '2026-11-30',
    requestedSlot: '07:30 AM',
    confirmedDate: '2026-11-30',
    confirmedSlot: '07:30 AM',
    labServiceId: 'lab-hba1c',
    status: 'CONFIRMED',
    notes: 'Baseline HbA1c before diet plan.',
    labBooking: {
      testName: 'HbA1c (Glycated Hemoglobin)',
      testTiming: 'OTHER',
      preparationInstructions:
        'Clinic Lab Protocol: Fasting is not required for standalone HbA1c. Stay well hydrated and bring any prior HbA1c reports from the last 6 months.',
      bringPriorReportsReminder: true,
      sampleStatus: 'SAMPLE_COLLECTED',
      collectedAt: '2026-11-30T07:42:00Z',
    },
    createdAt: '2026-11-27T10:00:00Z',
    updatedAt: '2026-11-29T08:15:00Z',
  },
  {
    id: 'apt-104',
    patientId: 'DC-2026-0392',
    clinicId: 'clinic-indiranagar',
    purpose: 'EXISTING_REPORT_REVIEW',
    requestedDate: '2026-12-01',
    requestedSlot: '04:00 PM',
    status: 'REQUESTED',
    notes: 'Uploaded outside lab thyroid & fasting insulin PDF; need doctor interpretation.',
    createdAt: '2026-11-29T17:45:00Z',
    updatedAt: '2026-11-29T17:45:00Z',
  },
];

export const SEED_DOCUMENTS: MedicalDocument[] = [
  {
    id: 'doc-rec-1',
    patientId: 'DC-2026-0418',
    uploadedBy: 'DiaCare Lab (Verified)',
    category: 'Lab Report',
    title: 'Q3 Glycemic & Renal Panel',
    fileName: 'ananya_q3_glycemic_panel.pdf',
    mimeType: 'application/pdf',
    sizeLabel: '1.4 MB',
    documentDate: '2026-09-12',
    uploadedAt: '2026-09-12T14:20:00Z',
    verifiedByClinic: true,
    summary: 'HbA1c 6.8%, Fasting Glucose 114 mg/dL, eGFR > 90 mL/min.',
    labMetrics: [
      { parameter: 'HbA1c (HPLC)', value: '6.8', unit: '%', reference: '< 7.0% Target' },
      { parameter: 'Fasting Plasma Glucose', value: '114', unit: 'mg/dL', reference: '80 – 130 mg/dL' },
      { parameter: 'Post-Meal (2hr PP)', value: '148', unit: 'mg/dL', reference: '< 180 mg/dL' },
      { parameter: 'Serum Creatinine', value: '0.82', unit: 'mg/dL', reference: '0.6 – 1.1 mg/dL' },
    ],
  },
  {
    id: 'doc-rec-2',
    patientId: 'DC-2026-0418',
    uploadedBy: 'Ananya Sharma (Patient)',
    category: 'Prescription',
    title: 'September Medication Plan',
    fileName: 'rx_sep_2026_dr_rao.jpg',
    mimeType: 'image/jpeg',
    sizeLabel: '840 KB',
    documentDate: '2026-09-14',
    uploadedAt: '2026-09-14T11:05:00Z',
    verifiedByClinic: true,
    summary: 'Metformin XR 500mg once daily after dinner; Vitamin D3 weekly.',
    prescriptionRows: [
      {
        medicine: 'Metformin XR 500 mg',
        dosage: '0 - 0 - 1',
        duration: '90 Days',
        instructions: 'After dinner with water',
      },
      {
        medicine: 'Cholecalciferol (Vit D3) 60,000 IU',
        dosage: '1 Cap / Week',
        duration: '8 Weeks',
        instructions: 'Sunday morning after breakfast',
      },
      {
        medicine: 'Post-Meal Walk Protocol',
        dosage: '15 Mins',
        duration: 'Daily',
        instructions: 'Gentle walk after dinner',
      },
    ],
  },
  {
    id: 'doc-rec-3',
    patientId: 'DC-2026-0392',
    uploadedBy: 'Rajesh Nair (Patient)',
    category: 'Lab Report',
    title: 'External Thyroid & Fasting Insulin Report',
    fileName: 'rajesh_external_thyroid_insulin.pdf',
    mimeType: 'application/pdf',
    sizeLabel: '1.1 MB',
    documentDate: '2026-11-26',
    uploadedAt: '2026-11-29T17:40:00Z',
    verifiedByClinic: false,
    summary: 'TSH 3.1 mIU/L, Fasting Insulin 11.4 uIU/mL, FBS 106 mg/dL.',
    labMetrics: [
      { parameter: 'TSH (Ultrasensitive)', value: '3.1', unit: 'mIU/L', reference: '0.4 – 4.2 mIU/L' },
      { parameter: 'Fasting Insulin', value: '11.4', unit: 'uIU/mL', reference: '2.6 – 24.9 uIU/mL' },
      { parameter: 'Fasting Blood Sugar', value: '106', unit: 'mg/dL', reference: '70 – 99 mg/dL' },
    ],
  },
];

export const SEED_CONSULTATIONS: ConsultationRecord[] = [
  {
    id: 'cons-1',
    patientId: 'DC-2026-0418',
    doctorId: 'doc-rao',
    doctorName: 'Dr. Kavita Rao',
    visitDate: '2026-09-14',
    purpose: 'CONSULTATION',
    notes: 'Patient reports steady morning readings (108–118 mg/dL). Mild post-lunch spike noted on high-rice days.',
    diagnosis: 'Type 2 Diabetes Mellitus — well-controlled (HbA1c 6.8%)',
    carePlan: 'Continue current nutrition distribution (half plate non-starchy greens). Repeat HbA1c and Lipid panel in 12 weeks.',
    prescription: 'Metformin XR 500 mg — 1 tablet after dinner for 90 days. Vitamin D3 60,000 IU weekly x 8 weeks.',
    prescriptionRows: [
      {
        medicine: 'Metformin XR 500 mg',
        dosage: '0 - 0 - 1',
        duration: '90 Days',
        instructions: 'After dinner',
      },
      {
        medicine: 'Vitamin D3 60,000 IU',
        dosage: 'Weekly once',
        duration: '8 Weeks',
        instructions: 'After breakfast',
      },
    ],
    nextReviewDate: '2026-12-18',
    signedAt: '2026-09-14T11:45:00Z',
  },
  {
    id: 'cons-2',
    patientId: 'DC-2026-0392',
    doctorId: 'doc-menon',
    doctorName: 'Dr. Vikram Menon',
    visitDate: '2026-08-20',
    purpose: 'CONSULTATION',
    notes: 'Baseline lifestyle evaluation. Family history of T2DM.',
    diagnosis: 'Impaired Fasting Glucose (Prediabetes)',
    carePlan: 'Structured resistance walking 30 mins/day. Re-check fasting insulin & FBS in 3 months.',
    prescription: 'No pharmacological therapy started. Medical nutrition counselling advised.',
    prescriptionRows: [
      {
        medicine: 'Medical Nutrition Therapy',
        dosage: 'Balanced Plate',
        duration: '90 Days',
        instructions: 'Follow DiaCare glycemic guide',
      },
    ],
    nextReviewDate: '2026-12-10',
    signedAt: '2026-08-20T16:10:00Z',
  },
];

export const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    recipientRole: 'patient',
    patientId: 'DC-2026-0418',
    title: 'Reschedule Proposed · Dr. Kavita Rao',
    message:
      'Clinic Admin proposed 2026-12-03 at 11:30 AM for your consultation. Please accept or request another slot.',
    category: 'reschedule',
    createdAt: '2026-11-29T18:35:00Z',
    read: false,
  },
  {
    id: 'notif-2',
    recipientRole: 'patient',
    patientId: 'DC-2026-0418',
    title: 'Reminder: Save Photo Copy of Your Records',
    message:
      'Please capture and upload a photo of your latest prescription or lab report in Medical Records for permanent backup.',
    category: 'reminder',
    createdAt: '2026-11-29T09:00:00Z',
    read: false,
  },
  {
    id: 'notif-3',
    recipientRole: 'patient',
    patientId: 'DC-2026-0418',
    title: 'Sample Collected · Ticket TKT-8419',
    message:
      'Your blood sample for HbA1c (Glycated Hemoglobin) has been collected by DiaCare Lab. You will be notified when processing completes.',
    category: 'lab',
    createdAt: '2026-11-29T08:15:00Z',
    read: true,
  },
  {
    id: 'notif-4',
    recipientRole: 'admin',
    title: 'New Blood-Test Request · DC-2026-0418',
    message: 'Ananya Sharma requested a Fasting Comprehensive Diabetic Panel for 2026-12-02 at 07:00 AM.',
    category: 'appointment',
    createdAt: '2026-11-29T18:10:00Z',
    read: false,
  },
];

export const SEED_EBOOKS: Ebook[] = [
  {
    id: 'book-1',
    title: 'The Glycemic Plate: Everyday Indian Kitchen Guide',
    author: 'Dr. Kavita Rao & DiaCare Nutrition Team',
    pages: 5,
    priceInr: 399,
    summary:
      'Practical portion frameworks for idli, dosa, rotis, millets, and festive meals without glucose rollercoasters.',
    coverImage: EBOOK_COVER_IMAGE,
    pdfFileName: 'glycemic_plate_guide_v1.pdf',
    publishDate: '2026-10-12',
    published: true,
    sampleChapter:
      'Chapter 1 — Sequence Matters: Starting each meal with 1 cup of fibrous vegetables before grains blunts post-meal glucose excursions.',
    pagesContent: [
      'Page 1 · Introduction to Meal Sequencing: Eating non-starchy fiber and protein before carbohydrates creates a gentler glucose curve after meals.',
      'Page 2 · Breakfast Framework: Pair 2 idlis or 1 dosa with a generous bowl of sambar and protein-rich chutney instead of plain carbs alone.',
      'Page 3 · Lunch Plate Ratio: Fill half your plate with sabzi/salad, one quarter with dal/paneer/curd, and one quarter with whole-grain roti or brown rice.',
      'Page 4 · Evening Tea & Snacks: Swap refined biscuits with roasted chana, almonds, or spiced buttermilk to avoid pre-dinner spikes.',
      'Page 5 · Dining Out & Travel Checklist: Carry nuts, hydrate before ordering, and prioritize grilled or steamed starters before main courses.',
    ],
  },
  {
    id: 'book-2',
    title: 'Decoding Your Lab Reports: HbA1c, Fasting & PP Explained',
    author: 'Dr. Vikram Menon',
    pages: 4,
    priceInr: 249,
    summary:
      'A clear patient companion to understanding fasting sugar, 2-hour post-prandial values, lipid ratios, and kidney screening.',
    pdfFileName: 'decoding_lab_reports_2026.pdf',
    publishDate: '2026-09-28',
    published: true,
    sampleChapter:
      'Chapter 1 — Why Single Readings Vary: A single finger-prick reflects a moment in time, whereas HbA1c captures an average across ~90 days.',
    pagesContent: [
      'Page 1 · What HbA1c Measures: Hemoglobin A1c reflects average blood glucose attached to red blood cells over 8 to 12 weeks.',
      'Page 2 · Fasting vs Post-Meal (PP): Fasting checks overnight hepatic glucose output; 2-hour PP checks how well your meal and insulin align.',
      'Page 3 · Kidney & Microalbumin Screening: Annual urine ACR and eGFR protect long-term kidney health alongside glucose control.',
      'Page 4 · Preparing for Your Doctor Review: Organize reports chronologically and attach digital photos before your clinic visit.',
    ],
  },
  {
    id: 'book-3',
    title: 'Travel, Festivals & Shift Work with Diabetes',
    author: 'DiaCare Clinical Educators',
    pages: 4,
    priceInr: 299,
    summary:
      'Time-zone meal planning, hydration checklists, and safe snack swaps for busy professionals and frequent travellers.',
    pdfFileName: 'travel_festivals_diabetes.pdf',
    publishDate: '2026-11-05',
    published: true,
    sampleChapter:
      'Chapter 1 — Preparing Your Travel Kit: Carry digital copies of your latest prescription, glucometer strips, and balanced protein-nut snacks.',
    pagesContent: [
      'Page 1 · Packing Your Care Kit: Always pack digital and paper copies of prescriptions plus extra supplies in cabin luggage.',
      'Page 2 · Navigating Festive Meals: Enjoy small portions of sweets immediately after a fiber-and-protein-rich meal rather than on an empty stomach.',
      'Page 3 · Shift-Work Meal Anchors: Space meals consistently around waking hours and keep hydration steady overnight.',
      'Page 4 · When to Contact Your Clinic: Log unusual highs or lows and request a report-review slot whenever routines shift.',
    ],
  },
];

export const SEED_BOOKMARKS: BookBookmark[] = [
  {
    patientId: 'DC-2026-0418',
    ebookId: 'book-2',
    page: 2,
    updatedAt: '2026-11-25T20:10:00Z',
  },
];

export const SEED_COURSES: Course[] = [
  {
    id: 'course-1',
    title: 'Understanding Daily Glucose Curves',
    instructor: 'Dr. Kavita Rao',
    isFree: true,
    priceInr: 0,
    totalMinutes: 42,
    thumbnailImage: COURSE_THUMB_IMAGE,
    uploadedDate: '2026-10-05',
    videoFileName: 'glucose_curves_series.mp4',
    description:
      'Free foundational recorded video course explaining fasting vs post-meal glucose dynamics and safe movement habits.',
    published: true,
    modules: [
      {
        id: 'mod-1',
        title: 'Module 1: Reading Your Numbers',
        lessons: [
          {
            id: 'les-1',
            title: '1.1 Fasting vs Post-Meal (PP) Targets',
            durationMinutes: 12,
            durationSeconds: 720,
            videoFileName: 'lesson_1_1_fasting_pp.mp4',
            summary: 'Why clinicians evaluate both baseline fasting values and 2-hour post-meal peaks.',
            keyTakeaways: [
              'Log meal start time accurately before PP testing.',
              'Share context (sleep, stress, illness) alongside readings.',
            ],
          },
          {
            id: 'les-2',
            title: '1.2 How 15-Minute Walks Reshape Curves',
            durationMinutes: 14,
            durationSeconds: 840,
            videoFileName: 'lesson_1_2_walks.mp4',
            summary: 'Light muscular contraction post-meal assists glucose uptake without strenuous exertion.',
            keyTakeaways: [
              'Aim for gentle walking 15–20 minutes after your largest meal.',
              'Track how your energy and readings feel over 7 days.',
            ],
          },
        ],
      },
      {
        id: 'mod-2',
        title: 'Module 2: Preparing for Clinic Visits',
        lessons: [
          {
            id: 'les-3',
            title: '2.1 Organizing Lab Reports & Prescriptions',
            durationMinutes: 16,
            durationSeconds: 960,
            videoFileName: 'lesson_2_1_records.mp4',
            summary: 'How uploading digital photos ahead of your visit helps your doctor spot long-term trends.',
            keyTakeaways: [
              'Upload prior reports under Medical Records before your consultation.',
              'Use Existing Report Review bookings when bringing outside lab PDFs.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'course-2',
    title: '12-Week Glycemic Meal & Exercise Protocol',
    instructor: 'Dr. Vikram Menon & Anjali Deshmukh (RD)',
    isFree: false,
    priceInr: 1299,
    totalMinutes: 47,
    thumbnailImage: COURSE_THUMB_IMAGE,
    uploadedDate: '2026-11-10',
    videoFileName: 'glycemic_12week_protocol.mp4',
    description:
      'Structured recorded curriculum with weekly meal templates, strength progressions, and sustainable metabolic habits.',
    published: true,
    modules: [
      {
        id: 'mod-3',
        title: 'Module 1: Balanced Macronutrient Plates',
        lessons: [
          {
            id: 'les-4',
            title: '1.1 Protein Anchors for Vegetarian & Mixed Diets',
            durationMinutes: 22,
            durationSeconds: 1320,
            videoFileName: 'lesson_protein_anchors.mp4',
            summary: 'Building satiety with dals, paneer, tofu, eggs, and fermented batters without carb overload.',
            keyTakeaways: [
              'Include 20–25g protein at breakfast to steady mid-morning cravings.',
              'Pair complex carbohydrates with healthy fats and fiber.',
            ],
          },
          {
            id: 'les-5',
            title: '1.2 Low-Impact Resistance Routines at Home',
            durationMinutes: 25,
            durationSeconds: 1500,
            videoFileName: 'lesson_resistance_home.mp4',
            summary: 'Safe 20-minute bodyweight and resistance-band sessions designed for insulin sensitivity.',
            keyTakeaways: [
              'Schedule 2–3 strength sessions per week.',
              'Check hydration and footwear before every session.',
            ],
          },
        ],
      },
    ],
  },
];

export const SEED_ENROLLMENTS: Enrollment[] = [
  {
    courseId: 'course-1',
    patientId: 'DC-2026-0418',
    enrolledAt: '2026-11-22T10:00:00Z',
    completedLessonIds: [],
    lessonProgressSeconds: { 'les-1': 245 },
    lastLessonId: 'les-1',
  },
];

export const SEED_ORDERS: DemoOrder[] = [
  {
    id: 'ORD-9012',
    patientId: 'DC-2026-0418',
    patientName: 'Ananya Sharma',
    itemType: 'EBOOK',
    itemId: 'book-2',
    itemTitle: 'Decoding Your Lab Reports: HbA1c, Fasting & PP Explained',
    amountInr: 249,
    status: 'SIMULATED_PAID',
    createdAt: '2026-11-18T12:15:00Z',
  },
  {
    id: 'ORD-9019',
    patientId: 'DC-2026-0392',
    patientName: 'Rajesh Nair',
    itemType: 'COURSE',
    itemId: 'course-2',
    itemTitle: '12-Week Glycemic Meal & Exercise Protocol',
    amountInr: 1299,
    status: 'SIMULATED_PAID',
    createdAt: '2026-11-24T15:30:00Z',
  },
];

export const SEED_AUDIT_EVENTS: AuditEvent[] = [
  {
    id: 'aud-1',
    actor: 'Dr. Kavita Rao',
    role: 'Doctor',
    action: 'Signed Consultation Note & Prescription',
    target: 'Patient DC-2026-0418',
    timestamp: '2026-09-14T11:45:00Z',
  },
  {
    id: 'aud-2',
    actor: 'Meera Krishnan (Clinic Admin)',
    role: 'Clinic Admin',
    action: 'Confirmed Lab Booking with Clinic Prep Instructions',
    target: 'Ticket TKT-8419 · DC-2026-0418',
    timestamp: '2026-11-27T11:10:00Z',
  },
  {
    id: 'aud-3',
    actor: 'DiaCare Lab Desk',
    role: 'Clinic Admin',
    action: 'Updated Sample Status to SAMPLE_COLLECTED',
    target: 'Ticket TKT-8419 · DC-2026-0418',
    timestamp: '2026-11-30T07:42:00Z',
  },
];
