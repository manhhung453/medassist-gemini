import { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, Settings, X, Zap } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  apiKey: string;
  hasServerApiKey: boolean;
  selectedModel: string;
  demoMode: boolean;
  fastMode: boolean;
  onClose: () => void;
  onSave: (config: {
    apiKey: string;
    model: string;
    demoMode: boolean;
    fastMode: boolean;
  }) => void;
}

const PROCESSING_PROFILES = [
  {
    id: 'gemini-3.8-flash',
    label: 'Cấu hình Tiêu chuẩn — Tốc độ cao (Khuyên dùng)',
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Cấu hình Siêu tốc — Phản hồi tối đa',
  },
  {
    id: 'gemini-4-hydrogen',
    label: 'Cấu hình Cân bằng — Suy luận mở rộng',
  },
  {
    id: 'gemini-4-argon',
    label: 'Cấu hình Chuyên sâu — Ca bệnh phức tạp',
  },
  {
    id: 'gemini-4-carbon',
    label: 'Cấu hình Cao cấp — Phân tích toàn diện',
  },
  {
    id: 'gemini-flash-latest',
    label: 'Cấu hình Tự động mới nhất',
  },
];

export function SettingsModal({
  isOpen,
  apiKey,
  hasServerApiKey,
  selectedModel,
  demoMode,
  fastMode,
  onClose,
  onSave,
}: SettingsModalProps) {
  const [draftKey, setDraftKey] = useState(apiKey);
  const [draftModel, setDraftModel] = useState(selectedModel);
  const [draftDemo, setDraftDemo] = useState(demoMode);
  const [draftFast, setDraftFast] = useState(fastMode);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraftKey(apiKey);
      setDraftModel(selectedModel);
      setDraftDemo(demoMode);
      setDraftFast(fastMode);
    }
  }, [isOpen, apiKey, selectedModel, demoMode, fastMode]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      apiKey: draftKey.trim(),
      model: draftModel.trim() || 'gemini-3.8-flash',
      demoMode: draftDemo,
      fastMode: draftFast,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="w-full max-w-lg rounded-t-2xl border border-slate-200 bg-white shadow-xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Thiết lập hệ thống</h2>
              <p className="text-xs text-slate-500">
                Cấu hình khóa kết nối máy chủ phân tích và tốc độ phản hồi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {hasServerApiKey && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
              Máy chủ đã cấu hình sẵn khóa kết nối mặc định. Bạn có thể để trống ô dưới đây nếu
              dùng kết nối của cơ sở y tế.
            </div>
          )}

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <KeyRound className="h-3.5 w-3.5 text-slate-500" />
              Khóa kết nối API (lưu cục bộ trên thiết bị này)
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder="Nhập khóa API..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-10 pl-3 text-sm text-slate-900 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute inset-y-0 right-2.5 flex items-center text-slate-400 hover:text-slate-600"
                title={showKey ? 'Ẩn khóa' : 'Hiện khóa'}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Chế độ xử lý chuyên môn
            </label>
            <select
              value={draftModel}
              onChange={(e) => setDraftModel(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
            >
              {PROCESSING_PROFILES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/70 p-3">
            <input
              type="checkbox"
              checked={draftFast}
              onChange={(e) => setDraftFast(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-sky-300 text-sky-700 focus:ring-sky-600"
            />
            <div>
              <span className="flex items-center gap-1 text-xs font-semibold text-sky-950">
                <Zap className="h-3.5 w-3.5 text-sky-700" />
                Ưu tiên phản hồi nhanh (Khuyên dùng)
              </span>
              <span className="block text-[11px] text-sky-800">
                Rút gọn thời gian chờ khi khám bệnh trực tiếp tại phòng khám hoặc khoa cấp cứu.
              </span>
            </div>
          </label>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <input
              type="checkbox"
              checked={draftDemo}
              onChange={(e) => setDraftDemo(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-sky-700 focus:ring-sky-600"
            />
            <div>
              <span className="block text-xs font-semibold text-slate-800">
                Dùng dữ liệu mẫu ngoại tuyến
              </span>
              <span className="block text-[11px] text-slate-500">
                Dùng bộ ca bệnh mẫu tích hợp sẵn (không gửi yêu cầu ra máy chủ bên ngoài).
              </span>
            </div>
          </label>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Đóng
            </button>
            <button
              type="submit"
              className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800"
            >
              Lưu thiết lập
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
