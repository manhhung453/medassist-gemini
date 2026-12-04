import { ArrowRight, ClipboardPlus, Loader2, UserRound } from 'lucide-react';
import type { Gender, PatientContext } from '../types.ts';

interface Step1IntakeProps {
  patient: PatientContext;
  chiefComplaint: string;
  isLoading: boolean;
  onChangePatient: (patient: PatientContext) => void;
  onChangeChiefComplaint: (text: string) => void;
  onSubmit: () => void;
}

const QUICK_TEMPLATES = [
  {
    label: 'Sốt cao nghi Dengue',
    complaint: 'Sốt cao liên tục 39.5°C ngày thứ 3, đau đầu vùng trán, mệt mỏi nhiều',
    age: '28 tuổi',
    gender: 'Nam' as Gender,
    weightKg: '65',
    duration: 'Ngày thứ 3',
  },
  {
    label: 'Ho khạc đờm, sốt',
    complaint: 'Ho khạc đờm vàng đục 4 ngày, sốt rét run, tức ngực khi ho, khó thở nhẹ',
    age: '56 tuổi',
    gender: 'Nam' as Gender,
    weightKg: '62',
    duration: '4 ngày',
  },
  {
    label: 'Đau ngực trái cấp',
    complaint: 'Đau thắt ngực trái dữ dội sau xương ức, khởi phát đột ngột cách nhập viện 40 phút',
    age: '63 tuổi',
    gender: 'Nam' as Gender,
    weightKg: '68',
    duration: '40 phút',
  },
  {
    label: 'Méo miệng, yếu nửa người',
    complaint: 'Khởi phát đột ngột méo miệng, nói khó và yếu nửa người phải cách 2 giờ',
    age: '65 tuổi',
    gender: 'Nam' as Gender,
    weightKg: '60',
    duration: '2 giờ',
  },
];

export function Step1Intake({
  patient,
  chiefComplaint,
  isLoading,
  onChangePatient,
  onChangeChiefComplaint,
  onSubmit,
}: Step1IntakeProps) {
  const updateField = <K extends keyof PatientContext>(key: K, value: PatientContext[K]) => {
    onChangePatient({ ...patient, [key]: value });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chiefComplaint.trim() || isLoading) return;
    onSubmit();
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-5 pb-20 sm:pb-0">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Cột trái: Hành chính & Cơ địa */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <UserRound className="h-4 w-4 text-sky-700" />
            <h2 className="text-sm font-bold text-slate-900">Hành chính &amp; Cơ địa bệnh nhân</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Tuổi</label>
              <input
                type="text"
                value={patient.age}
                onChange={(e) => updateField('age', e.target.value)}
                placeholder="VD: 35 tuổi"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Giới tính</label>
              <select
                value={patient.gender}
                onChange={(e) => {
                  const gender = e.target.value as Gender;
                  onChangePatient({
                    ...patient,
                    gender,
                    pregnant: gender === 'Nữ' ? patient.pregnant : false,
                  });
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
              >
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
                <option value="Khác">Khác</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Cân nặng (kg)
              </label>
              <input
                type="number"
                min="1"
                max="250"
                step="0.5"
                value={patient.weightKg}
                onChange={(e) => updateField('weightKg', e.target.value)}
                placeholder="VD: 60"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Thời gian khởi phát
              </label>
              <input
                type="text"
                value={patient.duration}
                onChange={(e) => updateField('duration', e.target.value)}
                placeholder="VD: Ngày thứ 3"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
              />
            </div>
          </div>

          {patient.gender === 'Nữ' && (
            <label className="mt-3 flex cursor-pointer items-center gap-2.5 rounded-xl border border-pink-200 bg-pink-50/70 px-3 py-2.5">
              <input
                type="checkbox"
                checked={patient.pregnant}
                onChange={(e) => updateField('pregnant', e.target.checked)}
                className="h-4 w-4 rounded border-pink-300 text-pink-600 focus:ring-pink-500"
              />
              <span className="text-xs font-medium text-pink-900">
                Bệnh nhân đang mang thai / nghi ngờ có thai
              </span>
            </label>
          )}

          <div className="mt-3.5 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Tiền sử bệnh nền
              </label>
              <input
                type="text"
                value={patient.medicalHistory}
                onChange={(e) => updateField('medicalHistory', e.target.value)}
                placeholder="VD: Tăng huyết áp, ĐTĐ type 2, COPD, suy thận..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Tiền sử dị ứng thuốc / thức ăn
              </label>
              <input
                type="text"
                value={patient.allergies}
                onChange={(e) => updateField('allergies', e.target.value)}
                placeholder="VD: Penicillin, Aspirin... (để trống nếu chưa ghi nhận)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Cột phải: Triệu chứng chính */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5 lg:col-span-7">
          <div>
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ClipboardPlus className="h-4 w-4 text-sky-700" />
                <h2 className="text-sm font-bold text-slate-900">
                  Triệu chứng chính (Lý do vào viện)
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-rose-600">* Bắt buộc</span>
            </div>

            <textarea
              rows={5}
              required
              value={chiefComplaint}
              onChange={(e) => onChangeChiefComplaint(e.target.value)}
              placeholder="Mô tả triệu chứng nổi bật nhất khiến bệnh nhân đến khám hoặc nhập viện..."
              className="w-full rounded-xl border border-slate-300 p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
            />

            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold text-slate-500">
                Ca lâm sàng mẫu (chọn nhanh để điền):
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.label}
                    type="button"
                    onClick={() => {
                      onChangeChiefComplaint(tpl.complaint);
                      onChangePatient({
                        ...patient,
                        age: tpl.age,
                        gender: tpl.gender,
                        weightKg: tpl.weightKg,
                        duration: tpl.duration,
                      });
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800"
                  >
                    + {tpl.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 hidden items-center justify-between gap-4 border-t border-slate-100 pt-4 sm:flex">
            <p className="text-xs text-slate-500">
              Hệ thống sẽ đề xuất danh sách triệu chứng kèm theo, dấu hiệu cờ đỏ và các hạng mục
              khám thực thể trọng tâm.
            </p>
            <button
              type="submit"
              disabled={!chiefComplaint.trim() || isLoading}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang tổng hợp gợi ý...
                </>
              ) : (
                <>
                  Tiếp tục sàng lọc triệu chứng
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </section>
      </div>

      {/* Thanh hành động cố định dưới màn hình trên điện thoại */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-md sm:hidden">
        <button
          type="submit"
          disabled={!chiefComplaint.trim() || isLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-700 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Đang tổng hợp gợi ý...
            </>
          ) : (
            <>
              Tiếp tục sàng lọc triệu chứng
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
