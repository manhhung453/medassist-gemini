import { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  ArrowLeft,
  BookOpenCheck,
  Check,
  ClipboardCopy,
  FlaskConical,
  Hospital,
  Pill,
  Printer,
  RotateCcw,
  ShieldAlert,
  Stethoscope,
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
  const triage = getTriageStyles(report.triageLevel);

  const handleCopySummary = async () => {
    const lines = [
      '=== TÓM TẮT HỒ SƠ LÂM SÀNG & PHÁC ĐỒ THAM KHẢO ===',
      `Tóm tắt bệnh án: ${report.clinicalSummary}`,
      `Phân tầng xử trí: ${report.triageLevel} — ${report.triageReason}`,
      `Chẩn đoán chính: ${report.primaryDiagnosis.name} (ICD-10: ${report.primaryDiagnosis.icd10})`,
      `Phân độ/Giai đoạn: ${report.primaryDiagnosis.severityOrStage}`,
      `Lập luận: ${report.primaryDiagnosis.reasoning}`,
      '',
      'Chẩn đoán phân biệt:',
      ...report.differentialDiagnoses.map(
        (d) => `- ${d.name} (${d.icd10}): ${d.reasoning} -> Loại trừ bằng: ${d.howToRuleOut}`
      ),
      '',
      'Xử trí ban đầu:',
      ...report.initialManagement.map((m) => `- [${m.urgency}] ${m.step}: ${m.action}`),
      '',
      `Phác đồ Bộ Y tế tham chiếu: ${report.bytProtocol.guidelineReference}`,
      'Thuốc & Liều tham khảo:',
      ...report.bytProtocol.medications.map(
        (med) => `- ${med.drugName}: ${med.dosage} (${med.routeAndDuration}). Lưu ý: ${med.contraindicationsOrNotes}`
      ),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback nếu clipboard bị hạn chế
    }
  };

  return (
    <div className="space-y-6">
      {/* Thanh công cụ in / copy */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span
            className={`rounded-full px-2.5 py-0.5 font-semibold ${
              report.mode === 'gemini'
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
            }`}
          >
            {report.mode === 'gemini' ? `Gemini AI (${report.modelUsed})` : 'Dữ liệu Demo'}
          </span>
          {input.patient.allergies && (
            <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-semibold text-rose-700 ring-1 ring-rose-200">
              Dị ứng: {input.patient.allergies}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Chỉnh sửa khám
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Đã sao chép
              </>
            ) : (
              <>
                <ClipboardCopy className="h-3.5 w-3.5" />
                Sao chép tóm tắt
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
          >
            <Printer className="h-3.5 w-3.5" />
            In phiếu & Phác đồ
          </button>
          <button
            type="button"
            onClick={onResetCase}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Ca mới
          </button>
        </div>
      </div>

      {/* Banner phân tầng khẩn cấp */}
      <section className={`print-container rounded-2xl border p-4 sm:p-5 ${triage.wrapper}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <AlertOctagon className={`h-5 w-5 shrink-0 ${triage.iconColor}`} />
            <span className={`rounded-md px-2.5 py-0.5 text-xs font-bold ${triage.badge}`}>
              {report.triageLevel}
            </span>
          </div>
          <span className="text-xs font-medium opacity-80">
            Ngày giờ tổng hợp: {new Date().toLocaleString('vi-VN')}
          </span>
        </div>
        <p className="mt-2 text-sm font-medium">{report.triageReason}</p>
      </section>

      {/* Tóm tắt bệnh án & Chẩn đoán chính */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="print-container rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <Stethoscope className="h-4 w-4 text-sky-600" />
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
          </div>
        </section>

        <section className="print-container rounded-2xl border border-sky-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-sky-600" />
              <h2 className="text-sm font-bold text-slate-900">Chẩn đoán Sơ bộ / Xác định</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-800">
                ICD-10: {report.primaryDiagnosis.icd10}
              </span>
              <span className="rounded-md bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700 ring-1 ring-teal-200">
                Mức phù hợp: {report.primaryDiagnosis.confidence}
              </span>
            </div>
          </div>

          <h3 className="text-lg font-bold text-slate-900">{report.primaryDiagnosis.name}</h3>
          <p className="mt-1 text-xs font-semibold text-sky-700">
            Phân độ / Giai đoạn: {report.primaryDiagnosis.severityOrStage}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            {report.primaryDiagnosis.reasoning}
          </p>

          {report.differentialDiagnoses.length > 0 && (
            <div className="mt-4 border-t border-slate-100 pt-3">
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                Chẩn đoán phân biệt cần lưu ý
              </h4>
              <div className="space-y-2">
                {report.differentialDiagnoses.map((diff) => (
                  <div
                    key={diff.name}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{diff.name}</span>
                      <span className="rounded bg-white px-2 py-0.5 font-semibold text-slate-600 ring-1 ring-slate-200">
                        {diff.icd10}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600">{diff.reasoning}</p>
                    <p className="mt-1 font-medium text-teal-700">
                      Loại trừ bằng: {diff.howToRuleOut}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Xử trí ban đầu & Đề xuất Cận lâm sàng */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="print-container print-break-inside-avoid rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <ShieldAlert className="h-4 w-4 text-rose-600" />
            <h2 className="text-sm font-bold text-slate-900">Xử trí ban đầu theo thứ tự ưu tiên</h2>
          </div>
          <div className="space-y-3">
            {report.initialManagement.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5"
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

        <section className="print-container print-break-inside-avoid rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <FlaskConical className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Đề xuất Cận lâm sàng cần làm</h2>
          </div>
          <div className="space-y-3">
            {report.recommendedWorkup.map((wk) => (
              <div key={wk.category} className="rounded-xl border border-slate-200 p-3.5">
                <h3 className="text-xs font-bold text-indigo-900">{wk.category}</h3>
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
      <section className="print-container rounded-2xl border-2 border-teal-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-teal-100 pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Phác đồ Điều trị theo Hướng dẫn Bộ Y tế Việt Nam
              </h2>
              <p className="mt-0.5 text-xs font-semibold text-teal-700">
                Tài liệu tham chiếu: {report.bytProtocol.guidelineReference}
              </p>
            </div>
          </div>
        </div>

        {/* Nguyên tắc điều trị */}
        <div className="mb-5 rounded-xl bg-teal-50/70 p-4">
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-teal-900">
            Nguyên tắc điều trị
          </h3>
          <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-800 sm:text-sm">
            {report.bytProtocol.treatmentPrinciples.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>

        {/* Thuốc điều trị */}
        <div className="mb-6">
          <div className="mb-3 flex items-center gap-2">
            <Pill className="h-4 w-4 text-teal-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Thuốc & Liều dùng tham khảo {input.patient.weightKg ? `(theo cân nặng ${input.patient.weightKg} kg)` : ''}
            </h3>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-xs font-bold text-slate-700">
                <tr>
                  <th className="px-4 py-3">Hoạt chất / Nhóm thuốc</th>
                  <th className="px-4 py-3">Chỉ định</th>
                  <th className="px-4 py-3">Liều lượng & Đường dùng</th>
                  <th className="px-4 py-3">Chống chỉ định & Lưu ý</th>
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
                    <td className="px-4 py-3 text-xs text-rose-800">{med.contraindicationsOrNotes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Điều trị không dùng thuốc, Theo dõi, Tiêu chuẩn nhập viện */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="print-break-inside-avoid rounded-xl border border-slate-200 p-4">
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-700">
              Điều trị hỗ trợ & Chăm sóc
            </h4>
            <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
              {report.bytProtocol.nonPharmacological.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="print-break-inside-avoid rounded-xl border border-slate-200 p-4">
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-700">
              Theo dõi & Tái khám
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
              Tư vấn & Dặn dò bệnh nhân / người nhà
            </h4>
            <ul className="list-disc space-y-1 pl-4 text-xs text-slate-700">
              {report.patientEducation.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Khuyến cáo pháp lý & y khoa */}
      <footer className="rounded-xl border border-slate-200 bg-slate-100/80 px-4 py-3 text-xs leading-relaxed text-slate-600">
        <strong>Khuyến cáo chuyên môn:</strong> {report.medicalDisclaimer}
      </footer>
    </div>
  );
}
