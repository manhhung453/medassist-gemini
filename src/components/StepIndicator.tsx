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
    title: 'Triệu chứng chính',
    subtitle: 'Thông tin BN & Lý do vào viện',
    icon: ClipboardList,
  },
  {
    id: 2 as const,
    title: 'Sàng lọc & Khám bệnh',
    subtitle: 'Chọn triệu chứng kèm theo & Sinh hiệu',
    icon: Stethoscope,
  },
  {
    id: 3 as const,
    title: 'Chẩn đoán & Phác đồ BYT',
    subtitle: 'Tổng hợp xử trí & Điều trị',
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
    <nav aria-label="Quy trình chẩn đoán lâm sàng" className="no-print mb-6">
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
                    ? 'border-sky-600 bg-white shadow-sm ring-2 ring-sky-600/15'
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
                      ? 'bg-sky-600 text-white'
                      : isCompleted
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {isCompleted ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Bước {step.id}
                    </span>
                  </div>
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
