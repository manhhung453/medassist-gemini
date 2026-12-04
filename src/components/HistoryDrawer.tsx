import { Clock, FileText, Trash2, X } from 'lucide-react';
import type { CaseHistoryItem } from '../types.ts';

interface HistoryDrawerProps {
  isOpen: boolean;
  items: CaseHistoryItem[];
  onClose: () => void;
  onSelect: (item: CaseHistoryItem) => void;
  onClear: () => void;
}

export function HistoryDrawer({
  isOpen,
  items,
  onClose,
  onSelect,
  onClear,
}: HistoryDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-sky-700" />
            <h2 className="text-sm font-bold text-slate-900">Hồ sơ ca bệnh đã lưu</h2>
          </div>
          <div className="flex items-center gap-1">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Xóa hết
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center text-center">
              <FileText className="mb-2 h-8 w-8 text-slate-300" />
              <p className="text-sm font-medium text-slate-600">Chưa có ca bệnh nào được lưu</p>
              <p className="mt-1 text-xs text-slate-400">
                Các ca sau khi hoàn tất Bước 3 sẽ tự động lưu tạm trên thiết bị này.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-left transition hover:border-sky-300 hover:bg-sky-50/30"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-sky-50 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-800 ring-1 ring-sky-200">
                      ICD-10: {item.icd10}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(item.timestamp).toLocaleString('vi-VN')}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-slate-900">
                    {item.primaryDiagnosis}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                    Triệu chứng chính: {item.chiefComplaint}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
