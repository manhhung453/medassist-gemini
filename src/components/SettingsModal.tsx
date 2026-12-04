import { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, Sparkles, X, Zap } from 'lucide-react';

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

const GEMINI_MODELS = [
  {
    id: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash (Khuyên dùng — Nhanh & Chính xác)',
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite (Siêu tốc độ cho phòng khám)',
  },
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen (Cân bằng tốc độ & suy luận)',
  },
  {
    id: 'gemini-4-argon',
    label: 'Gemini 4 Argon (Suy luận lâm sàng phức tạp — Chậm hơn)',
  },
  {
    id: 'gemini-4-carbon',
    label: 'Gemini 4 Carbon (Chuyên sâu cao cấp nhất — Chậm hơn)',
  },
  {
    id: 'gemini-flash-latest',
    label: 'Gemini Flash Latest (Alias mới nhất)',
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Cấu hình Gemini AI</h2>
              <p className="text-xs text-slate-500">
                Kết nối trực tiếp Google Gemini API hoặc dùng chế độ Demo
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
              Server đã cấu hình sẵn <code className="font-semibold">GEMINI_API_KEY</code> trong file{' '}
              <code>.env</code>. Bạn có thể để trống ô bên dưới nếu muốn dùng key của server.
            </div>
          )}

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <KeyRound className="h-3.5 w-3.5 text-slate-500" />
              Gemini API Key (lưu cục bộ trên trình duyệt)
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-10 pl-3 text-sm text-slate-900 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute inset-y-0 right-2.5 flex items-center text-slate-400 hover:text-slate-600"
                title={showKey ? 'Ẩn API Key' : 'Hiện API Key'}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Lấy miễn phí tại Google AI Studio (aistudio.google.com/apikey).
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Model Gemini sử dụng
            </label>
            <select
              value={draftModel}
              onChange={(e) => setDraftModel(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none"
            >
              {GEMINI_MODELS.map((m) => (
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
              className="mt-0.5 h-4 w-4 rounded border-sky-300 text-sky-600 focus:ring-sky-500"
            />
            <div>
              <span className="flex items-center gap-1 text-xs font-semibold text-sky-950">
                <Zap className="h-3.5 w-3.5 text-sky-600" />
                Chế độ Phản hồi Siêu nhanh (Khuyên dùng)
              </span>
              <span className="block text-[11px] text-sky-800">
                Giảm tối đa độ trễ suy luận nội bộ (thinking tối giản) và trả kết quả súc tích để AI phản hồi chỉ trong vài giây.
              </span>
            </div>
          </label>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <input
              type="checkbox"
              checked={draftDemo}
              onChange={(e) => setDraftDemo(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <div>
              <span className="block text-xs font-semibold text-slate-800">
                Bật chế độ Demo (không gọi API Gemini thật)
              </span>
              <span className="block text-[11px] text-slate-500">
                Dùng dữ liệu mô phỏng các ca lâm sàng mẫu (Sốt xuất huyết Dengue, Viêm phổi cộng đồng, Hội chứng vành cấp) để thử nghiệm giao diện.
              </span>
            </div>
          </label>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
            >
              Lưu cấu hình
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
