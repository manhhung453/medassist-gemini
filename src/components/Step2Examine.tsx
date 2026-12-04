import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  HeartPulse,
  Loader2,
  MinusCircle,
  PlusCircle,
  Stethoscope,
} from 'lucide-react';
import type { SuggestSymptomsResponse, VitalSigns } from '../types.ts';

interface Step2ExamineProps {
  chiefComplaint: string;
  suggestions: SuggestSymptomsResponse;
  selectedSymptoms: string[];
  negativeSymptoms: string[];
  additionalSymptoms: string;
  vitals: VitalSigns;
  selectedExamFindings: string[];
  examNotes: string;
  existingLabs: string;
  isLoading: boolean;
  onToggleSymptom: (symptomName: string, state: 'positive' | 'negative') => void;
  onChangeAdditionalSymptoms: (val: string) => void;
  onChangeVitals: (vitals: VitalSigns) => void;
  onToggleExamFinding: (finding: string) => void;
  onChangeExamNotes: (val: string) => void;
  onChangeExistingLabs: (val: string) => void;
  onBack: () => void;
  onSubmit: () => void;
}

export function Step2Examine({
  chiefComplaint,
  suggestions,
  selectedSymptoms,
  negativeSymptoms,
  additionalSymptoms,
  vitals,
  selectedExamFindings,
  examNotes,
  existingLabs,
  isLoading,
  onToggleSymptom,
  onChangeAdditionalSymptoms,
  onChangeVitals,
  onToggleExamFinding,
  onChangeExamNotes,
  onChangeExistingLabs,
  onBack,
  onSubmit,
}: Step2ExamineProps) {
  const updateVital = <K extends keyof VitalSigns>(key: K, value: string) => {
    onChangeVitals({ ...vitals, [key]: value });
  };

  return (
    <div className="space-y-6">
      {/* Tóm tắt định hướng ban đầu của AI */}
      <section className="rounded-2xl border border-sky-200 bg-gradient-to-r from-sky-50 via-white to-teal-50 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-sky-600 px-2 py-0.5 text-[11px] font-bold text-white">
                Định hướng AI
              </span>
              <span className="text-xs font-medium text-slate-500">
                Triệu chứng chính: <strong className="text-slate-800">{chiefComplaint}</strong>
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-700">
              {suggestions.chiefComplaintSummary}
            </p>
          </div>
        </div>

        {suggestions.initialOrientation.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Các hướng cần nghĩ tới:</span>
            {suggestions.initialOrientation.map((item) => (
              <span
                key={item}
                className="rounded-full border border-sky-200 bg-white px-2.5 py-0.5 text-xs font-medium text-sky-800"
              >
                {item}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Cờ đỏ cần loại trừ gấp */}
      {suggestions.redFlags.length > 0 && (
        <section className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5">
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-600" />
            <h3 className="text-sm font-bold text-rose-900">
              Dấu hiệu Cờ đỏ (Red Flags) — Bấm chọn nếu CÓ trên bệnh nhân
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {suggestions.redFlags.map((rf) => {
              const isPos = selectedSymptoms.includes(rf.label);
              return (
                <button
                  key={rf.id}
                  type="button"
                  onClick={() => onToggleSymptom(rf.label, 'positive')}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                    isPos
                      ? 'border-rose-500 bg-rose-100/90 ring-2 ring-rose-500/20'
                      : 'border-rose-200 bg-white hover:border-rose-300'
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      isPos
                        ? 'border-rose-600 bg-rose-600 text-white'
                        : 'border-rose-300 bg-white'
                    }`}
                  >
                    {isPos && <CheckCircle2 className="h-3 w-3" />}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-rose-950">{rf.label}</p>
                    <p className="mt-0.5 text-[11px] text-rose-700">{rf.reason}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Cột trái: Sàng lọc triệu chứng kèm theo */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-sky-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Chọn Triệu chứng kèm theo có trên bệnh nhân
              </h3>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1 text-sky-700">
                <PlusCircle className="h-3.5 w-3.5" /> Có ({selectedSymptoms.length})
              </span>
              <span className="inline-flex items-center gap-1 text-slate-600">
                <MinusCircle className="h-3.5 w-3.5" /> Không có ({negativeSymptoms.length})
              </span>
            </div>
          </div>

          <div className="space-y-5">
            {suggestions.symptomGroups.map((group) => (
              <div key={group.groupName} className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  {group.groupName}
                </h4>
                <div className="space-y-2">
                  {group.symptoms.map((sym) => {
                    const isPos = selectedSymptoms.includes(sym.name);
                    const isNeg = negativeSymptoms.includes(sym.name);

                    return (
                      <div
                        key={sym.id}
                        className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition ${
                          isPos
                            ? 'border-sky-500 bg-sky-50/70 ring-1 ring-sky-500/20'
                            : isNeg
                            ? 'border-slate-200 bg-slate-100/80 opacity-75'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onToggleSymptom(sym.name, 'positive')}
                          className="flex flex-1 items-start gap-2.5 text-left"
                        >
                          <div
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs transition ${
                              isPos
                                ? 'border-sky-600 bg-sky-600 text-white'
                                : 'border-slate-300 bg-white text-transparent'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-slate-900 sm:text-sm">
                              {sym.name}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                              {sym.clinicalHint}
                              {sym.relatedConditions.length > 0 && (
                                <span className="ml-1.5 text-sky-700">
                                  ({sym.relatedConditions.join(', ')})
                                </span>
                              )}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleSymptom(sym.name, 'negative')}
                          className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                            isNeg
                              ? 'border-slate-500 bg-slate-700 text-white'
                              : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                          }`}
                          title="Đánh dấu triệu chứng này Âm tính (bệnh nhân không có)"
                        >
                          {isNeg ? 'Đã loại (-)' : 'Không có'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-3">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Triệu chứng khác ghi nhận thêm (nếu có)
            </label>
            <input
              type="text"
              value={additionalSymptoms}
              onChange={(e) => onChangeAdditionalSymptoms(e.target.value)}
              placeholder="VD: Tiểu ít từ sáng, nổi mẩn ngứa vùng thân mình..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none"
            />
          </div>
        </section>

        {/* Cột phải: Sinh hiệu & Khám thực thể */}
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          {/* Sinh hiệu */}
          <div>
            <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <HeartPulse className="h-4 w-4 text-rose-600" />
              <h3 className="text-sm font-bold text-slate-900">Sinh hiệu (Vital Signs)</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Mạch (lần/phút)
                </label>
                <input
                  type="text"
                  value={vitals.pulse}
                  onChange={(e) => updateVital('pulse', e.target.value)}
                  placeholder="VD: 96"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Huyết áp (mmHg)
                </label>
                <input
                  type="text"
                  value={vitals.bp}
                  onChange={(e) => updateVital('bp', e.target.value)}
                  placeholder="VD: 110/70"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Nhiệt độ (°C)
                </label>
                <input
                  type="text"
                  value={vitals.temp}
                  onChange={(e) => updateVital('temp', e.target.value)}
                  placeholder="VD: 38.8"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Nhịp thở (lần/phút)
                </label>
                <input
                  type="text"
                  value={vitals.respRate}
                  onChange={(e) => updateVital('respRate', e.target.value)}
                  placeholder="VD: 20"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  SpO₂ (%)
                </label>
                <input
                  type="text"
                  value={vitals.spo2}
                  onChange={(e) => updateVital('spo2', e.target.value)}
                  placeholder="VD: 98"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Tri giác
                </label>
                <select
                  value={vitals.consciousness}
                  onChange={(e) => updateVital('consciousness', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-sky-500 focus:outline-none"
                >
                  <option value="Tỉnh táo (GCS 15)">Tỉnh táo (GCS 15)</option>
                  <option value="Mệt lả / Đáp ứng chậm">Mệt lả / Đáp ứng chậm</option>
                  <option value="Vật vã / Kích thích">Vật vã / Kích thích</option>
                  <option value="Lơ mơ / Ngủ gà">Lơ mơ / Ngủ gà</option>
                  <option value="Hôn mê">Hôn mê</option>
                </select>
              </div>
            </div>
          </div>

          {/* Khám thực thể gợi ý */}
          <div>
            <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <Stethoscope className="h-4 w-4 text-teal-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Khám thực thể (Chọn dấu hiệu phát hiện)
              </h3>
            </div>

            <div className="space-y-2">
              {suggestions.suggestedExamItems.map((ex) => {
                const label = `${ex.organ}: ${ex.finding}`;
                const checked = selectedExamFindings.includes(label);
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => onToggleExamFinding(label)}
                    className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                      checked
                        ? 'border-teal-500 bg-teal-50/70 ring-1 ring-teal-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? 'border-teal-600 bg-teal-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {checked && <CheckCircle2 className="h-3 w-3" />}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        <span className="text-teal-700">{ex.organ}:</span> {ex.finding}
                      </p>
                      <p className="text-[11px] text-slate-500">{ex.significance}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-3">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Ghi chú khám các cơ quan khác
              </label>
              <textarea
                rows={2}
                value={examNotes}
                onChange={(e) => onChangeExamNotes(e.target.value)}
                placeholder="VD: Tim đều, phổi thông khí đều 2 bên không ran, bụng mềm không điểm đau khu trú..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Cận lâm sàng đã có */}
          <div>
            <div className="mb-2 flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-indigo-600" />
              <label className="text-xs font-bold text-slate-800">
                Kết quả Cận lâm sàng đã có (nếu có)
              </label>
            </div>
            {suggestions.suggestedLabs.length > 0 && (
              <p className="mb-1.5 text-[11px] text-slate-500">
                Gợi ý cân nhắc: {suggestions.suggestedLabs.join(' • ')}
              </p>
            )}
            <textarea
              rows={2}
              value={existingLabs}
              onChange={(e) => onChangeExistingLabs(e.target.value)}
              placeholder="VD: Hct 46%, Tiểu cầu 95 G/L, NS1Ag (+), hoặc chưa làm CLS..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>
        </section>
      </div>

      {/* Thanh điều hướng */}
      <div className="flex flex-col-reverse gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại sửa triệu chứng chính
        </button>

        <button
          type="button"
          disabled={isLoading}
          onClick={onSubmit}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Đang tổng hợp phác đồ Bộ Y tế...
            </>
          ) : (
            <>
              Tổng hợp Chẩn đoán & Phác đồ Bộ Y tế
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
