// lib/functions.ts - Healthcare Agentic Functions

export interface PriorAuthForm {
  id: string;
  patientName: string;
  dateOfBirth: string;
  insuranceProvider: string;
  procedureName: string;
  clinicalJustification: string;
  recommendedProvider: string;
  estimatedCost: string;
  submissionDate: string;
}

export interface ReferralLetter {
  id: string;
  fromProvider: string;
  toProvider: string;
  patientName: string;
  dateOfBirth: string;
  referralReason: string;
  clinicalSummary: string;
  recommendations: string[];
  urgency: 'routine' | 'urgent' | 'emergency';
  dateIssued: string;
}

export interface Appointment {
  id: string;
  clinicName: string;
  specialty: string;
  providerName: string;
  date: string;
  time: string;
  location: string;
  phone: string;
  availableSlots: number;
}

export interface PatientIntake {
  patientName: string;
  dateOfBirth: string;
  gender: string;
  medicalHistory: string[];
  currentMedications: string[];
  allergies: string[];
  chiefComplaint: string;
  symptoms: string[];
  urgencyLevel: 'low' | 'medium' | 'high' | 'critical';
  recommendedSpecialties: string[];
}

export interface MedicalDocumentExplanation {
  documentType: string;
  summary: string;
  keyFindings: string[];
  importantDates: string[];
  nextSteps: string[];
  patientReadableSummary: string;
}

// FUNCTION 1: Generate Prior Authorization Form
export function generatePriorAuth(params: {
  patientName: string;
  dateOfBirth: string;
  insuranceProvider: string;
  procedureName: string;
  clinicalReason: string;
}): PriorAuthForm {
  const today = new Date().toISOString().split('T')[0];

  return {
    id: `PA-${Date.now()}`,
    patientName: params.patientName,
    dateOfBirth: params.dateOfBirth,
    insuranceProvider: params.insuranceProvider,
    procedureName: params.procedureName,
    clinicalJustification: params.clinicalReason,
    recommendedProvider: 'Qualified medical provider (to be assigned)',
    estimatedCost: '$2,500 - $5,000 (to be confirmed)',
    submissionDate: today,
  };
}

// FUNCTION 2: Generate Referral Letter
export function generateReferral(params: {
  patientName: string;
  dateOfBirth: string;
  referralReason: string;
  clinicalSummary: string;
  specialty: string;
  urgency: 'routine' | 'urgent' | 'emergency';
}): ReferralLetter {
  const today = new Date().toISOString().split('T')[0];

  return {
    id: `REF-${Date.now()}`,
    fromProvider: 'Primary Care Physician',
    toProvider: `${params.specialty} Specialist`,
    patientName: params.patientName,
    dateOfBirth: params.dateOfBirth,
    referralReason: params.referralReason,
    clinicalSummary: params.clinicalSummary,
    recommendations: [
      'Evaluation and management',
      'Consider imaging if clinically indicated',
      'Follow-up with primary care after specialty visit'
    ],
    urgency: params.urgency,
    dateIssued: today,
  };
}

// FUNCTION 3: Find Available Appointments (Mock Data)
export function findAppointments(params: {
  specialty: string;
  location?: string;
  daysAhead?: number;
}): Appointment[] {
  const mockClinics = [
    {
      clinicName: 'Metro Health Center',
      specialty: 'Cardiology',
      providerName: 'Dr. Sarah Chen',
      location: 'Manhattan, NY',
      phone: '(212) 555-0101',
    },
    {
      clinicName: 'City Medical Group',
      specialty: 'Neurology',
      providerName: 'Dr. James Wilson',
      location: 'Brooklyn, NY',
      phone: '(718) 555-0102',
    },
    {
      clinicName: 'Westside Clinic',
      specialty: 'Orthopedics',
      providerName: 'Dr. Maria Rodriguez',
      location: 'Queens, NY',
      phone: '(718) 555-0103',
    },
    {
      clinicName: 'Eastside Health',
      specialty: 'Gastroenterology',
      providerName: 'Dr. David Kumar',
      location: 'Bronx, NY',
      phone: '(718) 555-0104',
    },
  ];

  const daysAhead = params.daysAhead || 14;
  const appointments: Appointment[] = [];

  const matchingClinics = mockClinics.filter(
    clinic => clinic.specialty.toLowerCase() === params.specialty.toLowerCase()
  );

  matchingClinics.forEach((clinic) => {
    for (let i = 1; i <= 3; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i * 2);
      const dateStr = date.toISOString().split('T')[0];
      const times = ['09:00 AM', '02:00 PM', '04:30 PM'];

      times.forEach((time) => {
        appointments.push({
          id: `APT-${Date.now()}-${Math.random()}`,
          clinicName: clinic.clinicName,
          specialty: clinic.specialty,
          providerName: clinic.providerName,
          date: dateStr,
          time: time,
          location: clinic.location,
          phone: clinic.phone,
          availableSlots: Math.floor(Math.random() * 3) + 1,
        });
      });
    }
  });

  return appointments.slice(0, 6); // Return top 6 appointments
}

// FUNCTION 4: Organize Patient Intake
export function organizePatientIntake(params: {
  patientName: string;
  dateOfBirth: string;
  gender: string;
  medicalHistory?: string[];
  currentMedications?: string[];
  allergies?: string[];
  chiefComplaint: string;
  symptoms?: string[];
}): PatientIntake {
  const symptoms = params.symptoms || [];

  // Determine urgency based on symptoms
  const urgentKeywords = ['severe', 'chest', 'difficulty breathing', 'unconscious', 'bleeding'];
  const hasUrgent = symptoms.some(s => urgentKeywords.some(k => s.toLowerCase().includes(k)));

  let urgencyLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
  if (hasUrgent) urgencyLevel = 'high';

  // Recommend specialties based on chief complaint
  const specialtyMap: { [key: string]: string[] } = {
    'chest pain': ['Cardiology', 'Emergency Medicine'],
    'headache': ['Neurology', 'Primary Care'],
    'back pain': ['Orthopedics', 'Physical Medicine'],
    'breathing': ['Pulmonology', 'Emergency Medicine'],
    'stomach': ['Gastroenterology', 'Internal Medicine'],
  };

  let recommendedSpecialties: string[] = ['Primary Care'];
  for (const [key, specs] of Object.entries(specialtyMap)) {
    if (params.chiefComplaint.toLowerCase().includes(key)) {
      recommendedSpecialties = specs;
      break;
    }
  }

  return {
    patientName: params.patientName,
    dateOfBirth: params.dateOfBirth,
    gender: params.gender,
    medicalHistory: params.medicalHistory || [],
    currentMedications: params.currentMedications || [],
    allergies: params.allergies || [],
    chiefComplaint: params.chiefComplaint,
    symptoms: symptoms,
    urgencyLevel: urgencyLevel,
    recommendedSpecialties: recommendedSpecialties,
  };
}

// FUNCTION 5: Explain Medical Document
export function explainMedicalDocument(params: {
  documentType: string;
  documentContent: string;
}): MedicalDocumentExplanation {
  // Mock parsing - in reality would use Gemma 4 to parse the document
  const contentLower = params.documentContent.toLowerCase();

  const keyFindings: string[] = [];
  const importantDates: string[] = [];

  // Extract key findings (mock implementation)
  if (contentLower.includes('elevated')) keyFindings.push('Elevated values detected');
  if (contentLower.includes('normal')) keyFindings.push('Some normal results');
  if (contentLower.includes('abnormal')) keyFindings.push('Abnormal findings require follow-up');

  // Extract dates (mock - would parse real dates)
  const dateRegex = /\d{1,2}\/\d{1,2}\/\d{4}/g;
  const dates = params.documentContent.match(dateRegex) || [];
  importantDates.push(...dates);

  return {
    documentType: params.documentType,
    summary: `Summary of ${params.documentType}: This document contains medical information that has been reviewed. Key points have been extracted for patient understanding.`,
    keyFindings: keyFindings.length > 0 ? keyFindings : ['Document reviewed successfully'],
    importantDates: importantDates.length > 0 ? importantDates : ['Document date: Today'],
    nextSteps: [
      'Schedule follow-up with provider',
      'Bring this explanation to next appointment',
      'Contact clinic if you have questions'
    ],
    patientReadableSummary: `Your ${params.documentType} has been reviewed. Please discuss these results with your healthcare provider at your next visit.`,
  };
}
