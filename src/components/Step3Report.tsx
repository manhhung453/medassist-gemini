import { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  ArrowLeft,
  BookOpenCheck,
  Check,
  ClipboardCopy,
  Copy,
  FlaskConical,
  Hospital,
  Pill,
  Printer,
  RotateCcw,
  ShieldAlert,
  Stethoscope,
  Tag,
} from 'lucide-react';
import type { ClinicalAssessmentInput, DiagnosisProtocolResponse } from '../types.ts';

interface Step3ReportProps {
  input: ClinicalAssessmentInput;
  report: DiagnosisProtocolResponse;
  onBack: () => void;
  onResetCase: () => void;
}

function getTriageStyles(level: DiagnosisProtocolResponse['triageLevel']) {
  if (level === 'CẤP CỨU / NGUY KỊCH') {
    return {
      wrapper: 'border-rose-300 bg-rose-50 text-rose-950',
      badge: 'bg-rose-600 text-white',
      iconColor: 'text-rose-600',
    };
  }
  if (level === 'THEO DÕI SÁT / NHẬP VIỆN') {
    return {
      wrapper: 'border-amber-300 bg-amber-50 text-amber-950',
      badge: 'bg-amber-600 text-white',
      iconColor: 'text-amber-600',
    };
  }
  return {
    wrapper: 'border-emerald-300 bg-emerald-50 text-emerald-950',
    badge: 'bg-emerald-600 text-white',
    iconColor: 'text-emerald-600',
  };
}

function getUrgencyBadge(urgency: 'Ngay lập tức' | 'Ưu tiên' | 'Thường quy') {
  if (urgency === 'Ngay lập tức') return 'bg-rose-100 text-rose-800 border-rose-200';
  if (urgency === 'Ưu tiên') return 'bg-amber-100 text-amber-800 border-amber-200';
  return 'bg-slate-100 text-slate-700 border-slate-200';
}

export function Step3Report({ input, report, onBack, onResetCase }: Step3ReportProps) {
  const [copied, setCopied] = useState(false);
  const [copiedIcd, setCopiedIcd] = useState(false);
  const triage = getTriageStyles(report.triageLevel);
  const secondaryDiagnoses = report.secondaryDiagnoses ?? [];

  const handleCopyIcd = async () => {
    const icdLine = [
      `${report.primaryDiagnosis.icd10} - ${report.primaryDiagnosis.name}`,
      ...secondaryDiagnoses.map((s) => `${s.icd10} - ${s.name}`),
    ].join('; ');
    try {
      await navigator.clipboard.writeText(icdLine);
      setCopiedIcd(true);
      setTimeout(() => setCopiedIcd(false), 2000);
    } catch {
      // Bỏ qua nếu trình duyệt chặn clipboard
    }
  };

  const handleCopySummary = async () => {
    const lines = [
      '=== PHIẾU TÓM TẮT LÂM SÀNG & PHÁC ĐỒ BỘ Y TẾ ===',
      `Tóm tắt bệnh án: ${report.clinicalSummary}`,
      `Phân tầng xử trí: ${report.triageLevel} — ${report.triageReason}`,
      `Bệnh chính (ICD-10: ${report.primaryDiagnosis.icd10}): ${report.primaryDiagnosis.name}`,
      ...(report.primaryDiagnosis.icd10Description
        ? [`Danh mục ICD-10: ${report.primaryDiagnosis.icd10Description}`]
        : []),
      `Phân độ/Giai đoạn: ${report.primaryDiagnosis.severityOrStage}`,
      `Lập luận: ${report.primaryDiagnosis.reasoning}`,
      ...(secondaryDiagnoses.length > 0
        ? [
            '',
            'Bệnh kèm theo / Biến chứng (ICD-10):',
            ...secondaryDiagnoses.map((s) => `- [${s.icd10}] ${s.name}: ${s.note}`),
          ]
        : []),
      '',
      'Chẩn đoán phân biệt (ICD-10):',
      ...report.differentialDiagnoses.map(
        (d) => `- [${d.icd10}] ${d.name}: ${d.reasoning} -> Loại trừ bằng: ${d.howToRuleOut}`
      ),
      '',
      'Xử trí ban đầu:',
      ...report.initialManagement.map((m) => `- [${m.urgency}] ${m.step}: ${m.action}`),
      '',
      `Phác đồ Bộ Y tế tham chiếu: ${report.bytProtocol.guidelineReference}`,
      'Thuốc & Liều tham khảo:',
      ...report.bytProtocol.medications.map(
        (med) =>
          `- ${med.drugName}: ${med.dosage} (${med.routeAndDuration}). Lưu ý: ${med.contraindicationsOrNotes}`
      ),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Bỏ qua nếu trình duyệt chặn clipboard
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Thanh công cụ thao tác */}
      <div className="no-print flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span
            className={`rounded-full px-2.5 py-0.5 font-semibold ${
              report.mode === 'gemini'
                ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
            }`}
          >
            {report.mode === 'gemini' ? 'Phân tích trực tuyến' : 'Dữ liệu mẫu ngoại tuyến'}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
            {input.patient.gender}
            {input.patient.age ? `, ${input.patient.age}` : ''}
            {input.patient.weightKg ? `, ${input.patient.weightKg} kg` : ''}
          </span>
          {input.patient.allergies && (
            <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-semibold text-rose-700 ring-1 ring-rose-200">
              Dị ứng: {input.patient.allergies}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Sửa khám
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Đã sao chép
              </>
            ) : (
              <>
                <ClipboardCopy className="h-3.5 w-3.5" />
                Sao chép
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-800"
          >
            <Printer className="h-3.5 w-3.5" />
            In phác đồ
          </button>
          <button
            type="button"
            onClick={onResetCase}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Ca mới
          </button>
        </div>
      </div>

      {/* Phân tầng khẩn cấp */}
      <section className={`print-container rounded-2xl border p-4 sm:p-5 ${triage.wrapper}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <AlertOctagon className={`h-5 w-5 shrink-0 ${triage.iconColor}`} />
            <span className={`rounded-md px-2.5 py-0.5 text-xs font-bold ${triage.badge}`}>
              {report.triageLevel}
            </span>
          </div>
          <span className="text-xs font-medium opacity-80">
            {new Date().toLocaleString('vi-VN')}
          </span>
        </div>
        <p className="mt-2 text-sm font-medium leading-relaxed">{report.triageReason}</p>
      </section>

      {/* Tóm tắt bệnh án & Chẩn đoán chuẩn ICD-10 */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="print-container rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5 lg:col-span-5">
          <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <Stethoscope className="h-4 w-4 text-sky-700" />
            <h2 className="text-sm font-bold text-slate-900">Tóm tắt Bệnh án</h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-700">{report.clinicalSummary}</p>

          <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
            {input.selectedSymptoms.length > 0 && (
              <div>
                <span className="font-semibold text-slate-800">Triệu chứng dương tính: </span>
                {input.selectedSymptoms.join(', ')}
                {input.additionalSymptoms ? `, ${input.additionalSymptoms}` : ''}
              </div>
            )}
            {input.negativeSymptoms.length > 0 && (
              <div>
                <span className="font-semibold text-slate-800">Triệu chứng âm tính: </span>
                {input.negativeSymptoms.join(', ')}
              </div>
            )}
            {(input.vitals.pulse || input.vitals.bp || input.vitals.temp || input.vitals.spo2) && (
              <div>
                <span className="font-semibold text-slate-800">Sinh hiệu: </span>
                Mạch {input.vitals.pulse || '—'} l/p • HA {input.vitals.bp || '—'} mmHg • T°{' '}
                {input.vitals.temp || '—'}°C • SpO₂ {input.vitals.spo2 || '—'}%
              </div>
            )}
          </div>
        </section>

        <section className="print-container rounded-2xl border border-sky-200 bg-white p-4 shadow-2xs sm:p-5 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-sky-700" />
              <h2 className="text-sm font-bold text-slate-900">
                Chẩn đoán Lâm sàng theo chuẩn ICD-10
              </h2>
            </div>
            <span className="rounded-md bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 ring-1 ring-teal-200">
              Mức phù hợp: {report.primaryDiagnosis.confidence}
            </span>
          </div>

          {/* Khối Bệnh chính + Mã ICD-10 */}
          <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-800">
                  Bệnh chính
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-sky-700 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                  <Tag className="h-3 w-3" />
                  ICD-10: {report.primaryDiagnosis.icd10}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyIcd}
                className="no-print inline-flex items-center gap-1 rounded-md border border-sky-200 bg-white px-2 py-1 text-[11px] font-semibold text-sky-800 hover:bg-sky-100"
              >
                {copiedIcd ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" />
                    Đã chép mã
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Chép mã bệnh
                  </>
                )}
              </button>
            </div>

            <h3 className="mt-2 text-base font-bold text-slate-900 sm:text-lg">
              {report.primaryDiagnosis.name}
            </h3>
            {report.primaryDiagnosis.icd10Description && (
              <p className="mt-0.5 text-xs text-slate-600">
                <strong className="text-slate-700">Danh mục ICD-10:</strong>{' '}
                {report.primaryDiagnosis.icd10Description}
              </p>
            )}
            <p className="mt-1.5 text-xs font-semibold text-sky-800">
              Phân độ / Giai đoạn: {report.primaryDiagnosis.severityOrStage}
            </p>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            {report.primaryDiagnosis.reasoning}
          </p>

          {/* Bệnh kèm theo / Biến chứng ICD-10 */}
          {secondaryDiagnoses.length > 0 && (
            <div className="mt-4 border-t border-slate-100 pt-3">
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                Bệnh kèm theo / Biến chứng (ICD-10)
              </h4>
              <div className="space-y-2">
                {secondaryDiagnoses.map((sec) => (
                  <div
                    key={`${sec.icd10}-${sec.name}`}
                    className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900">{sec.name}</span>
                      <p className="mt-0.5 text-slate-600">{sec.note}</p>
                    </div>
                    <span className="shrink-0 rounded bg-white px-2 py-0.5 font-mono font-bold text-sky-800 ring-1 ring-slate-200">
                      {sec.icd10}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Chẩn đoán phân biệt */}
          {report.differentialDiagnoses.length > 0 && (
            <div className="mt-4 border-t border-slate-100 pt-3">
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                Chẩn đoán phân biệt cần lưu ý (ICD-10)
              </h4>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {report.differentialDiagnoses.map((diff) => (
                  <div
                    key={`${diff.icd10}-${diff.name}`}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-slate-900">{diff.name}</span>
                      <span className="shrink-0 rounded bg-white px-2 py-0.5 font-mono font-bold text-slate-700 ring-1 ring-slate-200">
                        {diff.icd10}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600">{diff.reasoning}</p>
                    <p className="mt-1 font-medium text-teal-800">
                      Loại trừ: {diff.howToRuleOut}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Xử trí ban đầu & Cận lâm sàng */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="print-container print-break-inside-avoid rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5 lg:col-span-6">
          <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <ShieldAlert className="h-4 w-4 text-rose-600" />
            <h2 className="text-sm font-bold text-slate-900">Xử trí ban đầu theo thứ tự ưu tiên</h2>
          </div>
          <div className="space-y-2.5">
            {report.initialManagement.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">{item.step}</span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${getUrgencyBadge(
                      item.urgency
                    )}`}
                  >
                    {item.urgency}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                  {item.action}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="print-container print-break-inside-avoid rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5 lg:col-span-6">
          <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <FlaskConical className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Chỉ định Cận lâm sàng cần làm</h2>
          </div>
          <div className="space-y-3">
            {report.recommendedWorkup.map((wk) => (
              <div key={wk.category} className="rounded-xl border border-slate-200 p-3.5">
                <h3 className="text-xs font-bold text-indigo-950">{wk.category}</h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs font-medium text-slate-800 sm:text-sm">
                  {wk.tests.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-slate-500">
                  <strong>Mục đích:</strong> {wk.purpose}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Phác đồ Điều trị Bộ Y tế */}
      <section className="print-container rounded-2xl border-2 border-teal-200 bg-white p-4 shadow-2xs sm:p-6">
        <div className="mb-4 flex items-start gap-3 border-b border-teal-100 pb-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
            <BookOpenCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Phác đồ Điều trị theo Hướng dẫn Bộ Y tế Việt Nam
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-teal-800">
              Tham chiếu: {report.bytProtocol.guidelineReference}
            </p>
          </div>
        </div>

        {/* Nguyên tắc điều trị */}
        <div className="mb-5 rounded-xl bg-teal-50/75 p-4">
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-teal-950">
            Nguyên tắc điều trị
          </h3>
          <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-800 sm:text-sm">
            {report.bytProtocol.treatmentPrinciples.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>

        {/* Thuốc điều trị: Dạng thẻ trên điện thoại + Dạng bảng trên máy tính */}
        <div className="mb-6">
          <div className="mb-3 flex items-center gap-2">
            <Pill className="h-4 w-4 text-teal-700" />
            <h3 className="text-sm font-bold text-slate-900">
              Thuốc &amp; Liều dùng tham khảo{' '}
              {input.patient.weightKg ? `(cân nặng ${input.patient.weightKg} kg)` : ''}
            </h3>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {report.bytProtocol.medications.map((med) => (
              <div
                key={med.drugName}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs"
              >
                <p className="text-sm font-bold text-slate-900">{med.drugName}</p>
                <p className="mt-1 text-slate-600">
                  <strong className="text-slate-800">Chỉ định:</strong> {med.indication}
                </p>
                <div className="mt-2 rounded-lg border border-sky-100 bg-white p-2.5">
                  <p className="font-semibold text-sky-900">{med.dosage}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{med.routeAndDuration}</p>
                </div>
                <p className="mt-2 text-[11px] font-medium text-rose-800">
                  <strong>Lưu ý / CCĐ:</strong> {med.contraindicationsOrNotes}
                </p>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded-xl border border-slate-200 md:block">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold text-slate-700">
                <tr>
                  <th className="px-4 py-3">Hoạt chất / Nhóm thuốc</th>
                  <th className="px-4 py-3">Chỉ định</th>
                  <th className="px-4 py-3">Liều lượng &amp; Đường dùng</th>
                  <th className="px-4 py-3">Chống chỉ định &amp; Lưu ý</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {report.bytProtocol.medications.map((med) => (
                  <tr key={med.drugName} className="align-top">
                    <td className="px-4 py-3 font-bold text-slate-900">{med.drugName}</td>
                    <td className="px-4 py-3 text-slate-700">{med.indication}</td>
                    <td className="px-4 py-3 text-slate-800">
                      <p className="font-semibold text-sky-900">{med.dosage}</p>
                      <p className="mt-1 text-xs text-slate-500">{med.routeAndDuration}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-rose-800">
                      {med.contraindicationsOrNotes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Điều trị hỗ trợ, Theo dõi, Tiêu chuẩn nhập viện */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="print-break-inside-avoid rounded-xl border border-slate-200 p-4">
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-700">
              Điều trị hỗ trợ &amp; Chăm sóc
            </h4>
            <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
              {report.bytProtocol.nonPharmacological.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="print-break-inside-avoid rounded-xl border border-slate-200 p-4">
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-700">
              Theo dõi &amp; Tái khám
            </h4>
            <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
              {report.bytProtocol.monitoringAndFollowUp.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="print-break-inside-avoid rounded-xl border border-amber-200 bg-amber-50/50 p-4">
            <div className="mb-2 flex items-center gap-1.5">
              <Hospital className="h-3.5 w-3.5 text-amber-700" />
              <h4 className="text-xs font-bold uppercase tracking-wide text-amber-900">
                Tiêu chuẩn nhập viện / Chuyển tuyến
              </h4>
            </div>
            <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-amber-950">
              {report.bytProtocol.hospitalizationCriteria.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Giáo dục sức khỏe */}
        {report.patientEducation.length > 0 && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h4 className="mb-1.5 text-xs font-bold text-slate-800">
              Tư vấn &amp; Dặn dò bệnh nhân / người nhà
            </h4>
            <ul className="list-disc space-y-1 pl-4 text-xs text-slate-700">
              {report.patientEducation.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Khuyến cáo chuyên môn */}
      <footer className="rounded-xl border border-slate-200 bg-slate-100/80 px-4 py-3 text-xs leading-relaxed text-slate-600">
        <strong>Khuyến cáo chuyên môn:</strong> {report.medicalDisclaimer}
      </footer>
    </div>
  );
}
