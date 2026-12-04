import { History, RotateCcw, Settings, ShieldCheck, Stethoscope } from 'lucide-react';

interface HeaderProps {
  hasApiKey: boolean;
  demoMode: boolean;
  historyCount: number;
  onOpenSettings: () => void;
  onOpenHistory: () => void;
  onResetCase: () => void;
}

export function Header({
  hasApiKey,
  demoMode,
  historyCount,
  onOpenSettings,
  onOpenHistory,
  onResetCase,
}: HeaderProps) {
  const isOnline = hasApiKey && !demoMode;

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-700 to-teal-600 text-white shadow-xs sm:h-10 sm:w-10">
            <Stethoscope className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-sm font-bold tracking-tight text-slate-900 sm:text-lg">
                MedAssist <span className="text-sky-700">Lâm Sàng</span>
              </h1>
              <span className="hidden rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800 ring-1 ring-teal-200 sm:inline-block">
                ICD-10 &amp; Phác đồ Bộ Y tế
              </span>
            </div>
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              Hệ thống Hỗ trợ Quyết định Lâm sàng (CDSS) dành cho bác sĩ
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              isOnline
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                : 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100'
            }`}
            title="Thiết lập kết nối hệ thống"
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden md:inline">
              {isOnline ? 'Trực tuyến' : 'Dữ liệu mẫu'}
            </span>
            <Settings className="h-3.5 w-3.5 opacity-75" />
          </button>

          <button
            type="button"
            onClick={onOpenHistory}
            className="relative inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            title="Hồ sơ ca bệnh đã lưu"
          >
            <History className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">Hồ sơ</span>
            {historyCount > 0 && (
              <span className="rounded-full bg-sky-700 px-1.5 py-0.2 text-[10px] font-semibold text-white">
                {historyCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onResetCase}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            title="Tạo ca khám mới"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">Ca mới</span>
          </button>
        </div>
      </div>
    </header>
  );
}
