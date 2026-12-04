export type Gender = 'Nam' | 'Nữ' | 'Khác';

export interface PatientContext {
  age: string;
  gender: Gender;
  weightKg: string;
  pregnant: boolean;
  duration: string;
  medicalHistory: string;
  allergies: string;
}

export interface InitialOrientationItem {
  name: string;
  icd10: string;
}

export interface RedFlagItem {
  id: string;
  label: string;
  reason: string;
}

export interface SuggestedSymptomItem {
  id: string;
  name: string;
  clinicalHint: string;
  relatedConditions: string[];
}

export interface SymptomGroup {
  groupName: string;
  symptoms: SuggestedSymptomItem[];
}

export interface SuggestedExamItem {
  id: string;
  organ: string;
  finding: string;
  significance: string;
}

export interface SuggestSymptomsResponse {
  mode: 'gemini' | 'demo';
  modelUsed: string;
  chiefComplaintSummary: string;
  initialOrientation: InitialOrientationItem[];
  redFlags: RedFlagItem[];
  symptomGroups: SymptomGroup[];
  suggestedExamItems: SuggestedExamItem[];
  suggestedLabs: string[];
}

export interface VitalSigns {
  pulse: string;
  bp: string;
  temp: string;
  respRate: string;
  spo2: string;
  consciousness: string;
}

export interface ClinicalAssessmentInput {
  patient: PatientContext;
  chiefComplaint: string;
  selectedSymptoms: string[];
  negativeSymptoms: string[];
  additionalSymptoms: string;
  vitals: VitalSigns;
  selectedExamFindings: string[];
  examNotes: string;
  existingLabs: string;
}

export interface SecondaryDiagnosisItem {
  name: string;
  icd10: string;
  note: string;
}

export interface DifferentialDiagnosisItem {
  name: string;
  icd10: string;
  reasoning: string;
  howToRuleOut: string;
}

export interface WorkupCategory {
  category: string;
  tests: string[];
  purpose: string;
}

export interface InitialManagementStep {
  step: string;
  action: string;
  urgency: 'Ngay lập tức' | 'Ưu tiên' | 'Thường quy';
}

export interface MedicationItem {
  drugName: string;
  indication: string;
  dosage: string;
  routeAndDuration: string;
  contraindicationsOrNotes: string;
}

export interface DiagnosisProtocolResponse {
  mode: 'gemini' | 'demo';
  modelUsed: string;
  clinicalSummary: string;
  triageLevel: 'CẤP CỨU / NGUY KỊCH' | 'THEO DÕI SÁT / NHẬP VIỆN' | 'NGOẠI TRÚ / THEO DÕI';
  triageReason: string;
  primaryDiagnosis: {
    name: string;
    icd10: string;
    icd10Description: string;
    confidence: 'Cao' | 'Trung bình' | 'Cần xác định thêm';
    severityOrStage: string;
    reasoning: string;
  };
  secondaryDiagnoses: SecondaryDiagnosisItem[];
  differentialDiagnoses: DifferentialDiagnosisItem[];
  recommendedWorkup: WorkupCategory[];
  initialManagement: InitialManagementStep[];
  bytProtocol: {
    guidelineReference: string;
    treatmentPrinciples: string[];
    medications: MedicationItem[];
    nonPharmacological: string[];
    monitoringAndFollowUp: string[];
    hospitalizationCriteria: string[];
  };
  patientEducation: string[];
  medicalDisclaimer: string;
}

export interface CaseHistoryItem {
  id: string;
  timestamp: string;
  chiefComplaint: string;
  primaryDiagnosis: string;
  icd10: string;
  input: ClinicalAssessmentInput;
  suggestions: SuggestSymptomsResponse;
  report: DiagnosisProtocolResponse;
}
