import { Activity, History, RotateCcw, Settings, Sparkles } from 'lucide-react';

interface HeaderProps {
  hasApiKey: boolean;
  demoMode: boolean;
  selectedModel: string;
  historyCount: number;
  onOpenSettings: () => void;
  onOpenHistory: () => void;
  onResetCase: () => void;
}

export function Header({
  hasApiKey,
  demoMode,
  selectedModel,
  historyCount,
  onOpenSettings,
  onOpenHistory,
  onResetCase,
}: HeaderProps) {
  const isLiveGemini = hasApiKey && !demoMode;

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-600 to-teal-600 text-white shadow-sm">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                MedAssist <span className="text-sky-600">Gemini</span>
              </h1>
              <span className="hidden rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700 ring-1 ring-teal-200 sm:inline-block">
                Phác đồ Bộ Y tế VN
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Hỗ trợ sàng lọc triệu chứng, chẩn đoán & xử trí lâm sàng cho bác sĩ
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              isLiveGemini
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
            }`}
            title="Cấu hình Gemini API Key & Model"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden md:inline">
              {isLiveGemini ? `Gemini (${selectedModel})` : 'Chế độ Demo — Cài API Key'}
            </span>
            <span className="md:hidden">{isLiveGemini ? 'Gemini Live' : 'Demo'}</span>
            <Settings className="h-3.5 w-3.5 opacity-70" />
          </button>

          <button
            type="button"
            onClick={onOpenHistory}
            className="relative flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            title="Lịch sử ca bệnh phiên làm việc"
          >
            <History className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Lịch sử</span>
            {historyCount > 0 && (
              <span className="rounded-full bg-sky-600 px-1.5 py-0.2 text-[10px] font-semibold text-white">
                {historyCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onResetCase}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            title="Bắt đầu ca bệnh mới"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Ca mới</span>
          </button>
        </div>
      </div>
    </header>
  );
}
