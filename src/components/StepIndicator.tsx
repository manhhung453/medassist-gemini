import { Check, ClipboardList, FileText, Stethoscope } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: 1 | 2 | 3;
  canGoStep2: boolean;
  canGoStep3: boolean;
  onSelectStep: (step: 1 | 2 | 3) => void;
}

const STEPS = [
  {
    id: 1 as const,
    shortTitle: 'Triệu chứng chính',
    title: 'Tiếp nhận & Triệu chứng chính',
    subtitle: 'Cơ địa bệnh nhân & Lý do vào viện',
    icon: ClipboardList,
  },
  {
    id: 2 as const,
    shortTitle: 'Sàng lọc & Khám',
    title: 'Sàng lọc & Khám thực thể',
    subtitle: 'Triệu chứng kèm theo & Sinh hiệu',
    icon: Stethoscope,
  },
  {
    id: 3 as const,
    shortTitle: 'Chẩn đoán & Phác đồ',
    title: 'Chẩn đoán ICD-10 & Phác đồ',
    subtitle: 'Xử trí & Điều trị Bộ Y tế',
    icon: FileText,
  },
];

export function StepIndicator({
  currentStep,
  canGoStep2,
  canGoStep3,
  onSelectStep,
}: StepIndicatorProps) {
  return (
    <nav aria-label="Quy trình khám và chẩn đoán" className="no-print mb-5 sm:mb-6">
      {/* Mobile compact horizontal stepper */}
      <div className="rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs sm:hidden">
        <div className="flex items-center justify-between gap-1">
          {STEPS.map((step, idx) => {
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            const isDisabled =
              (step.id === 2 && !canGoStep2) || (step.id === 3 && !canGoStep3);

            return (
              <div key={step.id} className="flex flex-1 items-center">
                <button
                  type="button"
                  disabled={isDisabled}
                  onClick={() => onSelectStep(step.id)}
                  className={`flex w-full flex-col items-center gap-1 rounded-lg px-1.5 py-1.5 text-center transition ${
                    isActive
                      ? 'bg-sky-50 text-sky-800'
                      : isDisabled
                      ? 'opacity-45'
                      : 'text-slate-600'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                      isActive
                        ? 'bg-sky-700 text-white'
                        : isCompleted
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5" /> : step.id}
                  </span>
                  <span className="line-clamp-1 text-[11px] font-semibold">
                    {step.shortTitle}
                  </span>
                </button>
                {idx < STEPS.length - 1 && (
                  <div
                    className={`mx-0.5 h-0.5 w-4 shrink-0 rounded ${
                      currentStep > step.id ? 'bg-teal-500' : 'bg-slate-200'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Tablet & Desktop structured 3-column stepper */}
      <ol className="hidden grid-cols-3 gap-3 sm:grid">
        {STEPS.map((step) => {
          const Icon = step.icon;
          const isActive = currentStep === step.id;
          const isCompleted = currentStep > step.id;
          const isDisabled =
            (step.id === 2 && !canGoStep2) || (step.id === 3 && !canGoStep3);

          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={isDisabled}
                onClick={() => onSelectStep(step.id)}
                className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                  isActive
                    ? 'border-sky-700 bg-white shadow-xs ring-2 ring-sky-700/15'
                    : isCompleted
                    ? 'border-teal-200 bg-teal-50/50 hover:bg-teal-50'
                    : isDisabled
                    ? 'cursor-not-allowed border-slate-200 bg-slate-100/70 opacity-60'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                    isActive
                      ? 'bg-sky-700 text-white'
                      : isCompleted
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {isCompleted ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Bước {step.id}
                  </span>
                  <p className="truncate text-sm font-semibold text-slate-900">{step.title}</p>
                  <p className="truncate text-xs text-slate-500">{step.subtitle}</p>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
