import { useEffect, useState } from 'react';
import { AlertCircle, Info, LockKeyhole } from 'lucide-react';
import { Header } from './components/Header.tsx';
import { StepIndicator } from './components/StepIndicator.tsx';
import { Step1Intake } from './components/Step1Intake.tsx';
import { Step2Examine } from './components/Step2Examine.tsx';
import { Step3Report } from './components/Step3Report.tsx';
import { SettingsModal } from './components/SettingsModal.tsx';
import { HistoryDrawer } from './components/HistoryDrawer.tsx';
import type {
  CaseHistoryItem,
  ClinicalAssessmentInput,
  DiagnosisProtocolResponse,
  PatientContext,
  SuggestSymptomsResponse,
  VitalSigns,
} from './types.ts';

const INITIAL_PATIENT: PatientContext = {
  age: '',
  gender: 'Nam',
  weightKg: '',
  pregnant: false,
  duration: '',
  medicalHistory: '',
  allergies: '',
};

const INITIAL_VITALS: VitalSigns = {
  pulse: '',
  bp: '',
  temp: '',
  respRate: '',
  spo2: '',
  consciousness: 'Tỉnh táo (GCS 15)',
};

const STORAGE_CONFIG_KEY = 'medassist_gemini_config_v1';
const STORAGE_HISTORY_KEY = 'medassist_case_history_v1';
const STORAGE_ACCESS_KEY = 'medassist_access_code_v1';

export default function App() {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Thiết lập kết nối
  const [hasServerApiKey, setHasServerApiKey] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [selectedModel, setSelectedModel] = useState('gemini-3.8-flash');
  const [demoMode, setDemoMode] = useState(false);
  const [fastMode, setFastMode] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Bảo vệ truy cập (chỉ bật nếu server đặt APP_ACCESS_CODE)
  const [requiresAccessCode, setRequiresAccessCode] = useState(false);
  const [accessCode, setAccessCode] = useState('');
  const [accessVerified, setAccessVerified] = useState(false);
  const [accessInput, setAccessInput] = useState('');
  const [accessError, setAccessError] = useState<string | null>(null);
  const [checkingAccess, setCheckingAccess] = useState(false);

  // Dữ liệu ca bệnh hiện tại
  const [patient, setPatient] = useState<PatientContext>(INITIAL_PATIENT);
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [suggestions, setSuggestions] = useState<SuggestSymptomsResponse | null>(null);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [negativeSymptoms, setNegativeSymptoms] = useState<string[]>([]);
  const [additionalSymptoms, setAdditionalSymptoms] = useState('');
  const [vitals, setVitals] = useState<VitalSigns>(INITIAL_VITALS);
  const [selectedExamFindings, setSelectedExamFindings] = useState<string[]>([]);
  const [examNotes, setExamNotes] = useState('');
  const [existingLabs, setExistingLabs] = useState('');
  const [report, setReport] = useState<DiagnosisProtocolResponse | null>(null);

  // Trạng thái UI
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState<CaseHistoryItem[]>([]);

  useEffect(() => {
    try {
      const savedConfig = localStorage.getItem(STORAGE_CONFIG_KEY);
      if (savedConfig) {
        const parsed = JSON.parse(savedConfig) as {
          apiKey?: string;
          model?: string;
          demoMode?: boolean;
          fastMode?: boolean;
        };
        if (parsed.apiKey) setApiKey(parsed.apiKey);
        if (parsed.model) setSelectedModel(parsed.model);
        if (typeof parsed.demoMode === 'boolean') setDemoMode(parsed.demoMode);
        if (typeof parsed.fastMode === 'boolean') setFastMode(parsed.fastMode);
      }

      const savedHistory = localStorage.getItem(STORAGE_HISTORY_KEY);
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory) as CaseHistoryItem[]);
      }

      const savedAccess = localStorage.getItem(STORAGE_ACCESS_KEY) || '';
      if (savedAccess) {
        setAccessCode(savedAccess);
      }
    } catch {
      // Bỏ qua lỗi đọc localStorage
    }

    fetch('/api/health')
      .then((res) => res.json())
      .then(
        async (data: {
          hasServerApiKey?: boolean;
          requiresAccessCode?: boolean;
          defaultModel?: string;
        }) => {
          setHasServerApiKey(Boolean(data.hasServerApiKey));
          const needsCode = Boolean(data.requiresAccessCode);
          setRequiresAccessCode(needsCode);

          if (needsCode) {
            const savedAccess = localStorage.getItem(STORAGE_ACCESS_KEY) || '';
            if (savedAccess) {
              const verifyRes = await fetch('/api/verify-access', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: savedAccess }),
              });
              if (verifyRes.ok) {
                setAccessVerified(true);
              }
            }
          } else {
            setAccessVerified(true);
          }

          if (data.defaultModel && !localStorage.getItem(STORAGE_CONFIG_KEY)) {
            setSelectedModel(data.defaultModel);
          }
        }
      )
      .catch(() => {
        // Server có thể đang khởi động
      });
  }, []);

  const hasEffectiveApiKey = Boolean(apiKey.trim() || hasServerApiKey);

  const buildHeaders = (): HeadersInit => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-gemini-model': selectedModel,
      'x-fast-mode': fastMode ? 'true' : 'false',
    };
    if (apiKey.trim()) {
      headers['x-gemini-api-key'] = apiKey.trim();
    }
    if (accessCode.trim()) {
      headers['x-access-code'] = accessCode.trim();
    }
    if (demoMode) {
      headers['x-demo-mode'] = 'true';
    }
    return headers;
  };

  const handleVerifyAccessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessInput.trim()) return;
    setCheckingAccess(true);
    setAccessError(null);
    try {
      const res = await fetch('/api/verify-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: accessInput.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setAccessError(data.error || 'Mã truy cập không đúng.');
        return;
      }
      setAccessCode(accessInput.trim());
      setAccessVerified(true);
      localStorage.setItem(STORAGE_ACCESS_KEY, accessInput.trim());
    } catch {
      setAccessError('Không thể kết nối máy chủ để xác thực.');
    } finally {
      setCheckingAccess(false);
    }
  };

  const handleSaveSettings = (config: {
    apiKey: string;
    model: string;
    demoMode: boolean;
    fastMode: boolean;
  }) => {
    setApiKey(config.apiKey);
    setSelectedModel(config.model);
    setDemoMode(config.demoMode);
    setFastMode(config.fastMode);
    localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
  };

  const handleResetCase = () => {
    setStep(1);
    setPatient(INITIAL_PATIENT);
    setChiefComplaint('');
    setSuggestions(null);
    setSelectedSymptoms([]);
    setNegativeSymptoms([]);
    setAdditionalSymptoms('');
    setVitals(INITIAL_VITALS);
    setSelectedExamFindings([]);
    setExamNotes('');
    setExistingLabs('');
    setReport(null);
    setErrorMsg(null);
  };

  const handleStep1Submit = async () => {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/suggest-symptoms', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          chiefComplaint: chiefComplaint.trim(),
          patient,
        }),
      });
      const data = await res.json();
      if (res.status === 401 && data.code === 'ACCESS_CODE_REQUIRED') {
        setAccessVerified(false);
        setAccessError('Phiên mã truy cập đã thay đổi. Vui lòng nhập lại.');
        return;
      }
      if (!res.ok) {
        throw new Error(data.error || 'Không thể lấy gợi ý triệu chứng từ hệ thống.');
      }
      setSuggestions(data as SuggestSymptomsResponse);
      setSelectedSymptoms([]);
      setNegativeSymptoms([]);
      setSelectedExamFindings([]);
      setReport(null);
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleSymptom = (symptomName: string, targetState: 'positive' | 'negative') => {
    if (targetState === 'positive') {
      setNegativeSymptoms((prev) => prev.filter((s) => s !== symptomName));
      setSelectedSymptoms((prev) =>
        prev.includes(symptomName)
          ? prev.filter((s) => s !== symptomName)
          : [...prev, symptomName]
      );
    } else {
      setSelectedSymptoms((prev) => prev.filter((s) => s !== symptomName));
      setNegativeSymptoms((prev) =>
        prev.includes(symptomName)
          ? prev.filter((s) => s !== symptomName)
          : [...prev, symptomName]
      );
    }
  };

  const handleToggleExamFinding = (finding: string) => {
    setSelectedExamFindings((prev) =>
      prev.includes(finding) ? prev.filter((f) => f !== finding) : [...prev, finding]
    );
  };

  const currentAssessmentInput: ClinicalAssessmentInput = {
    patient,
    chiefComplaint: chiefComplaint.trim(),
    selectedSymptoms,
    negativeSymptoms,
    additionalSymptoms: additionalSymptoms.trim(),
    vitals,
    selectedExamFindings,
    examNotes: examNotes.trim(),
    existingLabs: existingLabs.trim(),
  };

  const handleStep2Submit = async () => {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/diagnose', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify(currentAssessmentInput),
      });
      const data = await res.json();
      if (res.status === 401 && data.code === 'ACCESS_CODE_REQUIRED') {
        setAccessVerified(false);
        setAccessError('Phiên mã truy cập đã thay đổi. Vui lòng nhập lại.');
        return;
      }
      if (!res.ok) {
        throw new Error(data.error || 'Không thể tổng hợp chẩn đoán và phác đồ.');
      }

      const diagnosisReport = data as DiagnosisProtocolResponse;
      setReport(diagnosisReport);
      setStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (suggestions) {
        const newEntry: CaseHistoryItem = {
          id: `${Date.now()}`,
          timestamp: new Date().toISOString(),
          chiefComplaint: chiefComplaint.trim(),
          primaryDiagnosis: diagnosisReport.primaryDiagnosis.name,
          icd10: diagnosisReport.primaryDiagnosis.icd10,
          input: currentAssessmentInput,
          suggestions,
          report: diagnosisReport,
        };
        setHistory((prev) => {
          const next = [newEntry, ...prev].slice(0, 20);
          localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(next));
          return next;
        });
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadHistoryItem = (item: CaseHistoryItem) => {
    setPatient(item.input.patient);
    setChiefComplaint(item.input.chiefComplaint);
    setSelectedSymptoms(item.input.selectedSymptoms);
    setNegativeSymptoms(item.input.negativeSymptoms);
    setAdditionalSymptoms(item.input.additionalSymptoms);
    setVitals(item.input.vitals);
    setSelectedExamFindings(item.input.selectedExamFindings);
    setExamNotes(item.input.examNotes);
    setExistingLabs(item.input.existingLabs);
    setSuggestions(item.suggestions);
    setReport(item.report);
    setErrorMsg(null);
    setStep(3);
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem(STORAGE_HISTORY_KEY);
  };

  if (requiresAccessCode && !accessVerified) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f3f6fa] p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-700 text-white">
              <LockKeyhole className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900">MedAssist Lâm Sàng</h1>
              <p className="text-xs text-slate-500">
                Nhập mã truy cập bác sĩ để sử dụng hệ thống
              </p>
            </div>
          </div>

          <form onSubmit={handleVerifyAccessSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Mã truy cập (Access Code)
              </label>
              <input
                type="password"
                value={accessInput}
                onChange={(e) => setAccessInput(e.target.value)}
                placeholder="Nhập mã truy cập..."
                autoFocus
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
              />
            </div>

            {accessError && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {accessError}
              </p>
            )}

            <button
              type="submit"
              disabled={!accessInput.trim() || checkingAccess}
              className="w-full rounded-xl bg-sky-700 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60"
            >
              {checkingAccess ? 'Đang xác thực...' : 'Mở khóa hệ thống'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f3f6fa] pb-12">
      <Header
        hasApiKey={hasEffectiveApiKey}
        demoMode={demoMode}
        historyCount={history.length}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenHistory={() => setHistoryOpen(true)}
        onResetCase={handleResetCase}
      />

      <main className="mx-auto max-w-6xl px-3 pt-4 sm:px-6 sm:pt-6">
        {(!hasEffectiveApiKey || demoMode) && (
          <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 text-xs text-amber-950 sm:mb-5">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                Đang sử dụng <strong>Dữ liệu mẫu ngoại tuyến</strong>. Thiết lập khóa kết nối để
                bật phân tích trực tuyến theo từng ca bệnh.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="rounded-lg bg-amber-600 px-3 py-1 font-semibold text-white hover:bg-amber-700"
            >
              Thiết lập
            </button>
          </div>
        )}

        <StepIndicator
          currentStep={step}
          canGoStep2={Boolean(suggestions)}
          canGoStep3={Boolean(report)}
          onSelectStep={(s) => setStep(s)}
        />

        {errorMsg && (
          <div className="no-print mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900 sm:mb-5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div className="flex-1">
              <p className="font-semibold">Không thể xử lý yêu cầu</p>
              <p className="text-xs text-rose-800">{errorMsg}</p>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-xs font-semibold text-rose-700 hover:underline"
            >
              Đóng
            </button>
          </div>
        )}

        {step === 1 && (
          <Step1Intake
            patient={patient}
            chiefComplaint={chiefComplaint}
            isLoading={isLoading}
            onChangePatient={setPatient}
            onChangeChiefComplaint={setChiefComplaint}
            onSubmit={handleStep1Submit}
          />
        )}

        {step === 2 && suggestions && (
          <Step2Examine
            patient={patient}
            chiefComplaint={chiefComplaint}
            suggestions={suggestions}
            selectedSymptoms={selectedSymptoms}
            negativeSymptoms={negativeSymptoms}
            additionalSymptoms={additionalSymptoms}
            vitals={vitals}
            selectedExamFindings={selectedExamFindings}
            examNotes={examNotes}
            existingLabs={existingLabs}
            isLoading={isLoading}
            onToggleSymptom={handleToggleSymptom}
            onChangeAdditionalSymptoms={setAdditionalSymptoms}
            onChangeVitals={setVitals}
            onToggleExamFinding={handleToggleExamFinding}
            onChangeExamNotes={setExamNotes}
            onChangeExistingLabs={setExistingLabs}
            onBack={() => setStep(1)}
            onSubmit={handleStep2Submit}
          />
        )}

        {step === 3 && report && (
          <Step3Report
            input={currentAssessmentInput}
            report={report}
            onBack={() => setStep(2)}
            onResetCase={handleResetCase}
          />
        )}
      </main>

      <SettingsModal
        isOpen={settingsOpen}
        apiKey={apiKey}
        hasServerApiKey={hasServerApiKey}
        selectedModel={selectedModel}
        demoMode={demoMode}
        fastMode={fastMode}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveSettings}
      />

      <HistoryDrawer
        isOpen={historyOpen}
        items={history}
        onClose={() => setHistoryOpen(false)}
        onSelect={handleLoadHistoryItem}
        onClear={handleClearHistory}
      />
    </div>
  );
}
