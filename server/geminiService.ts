import { GoogleGenAI, ThinkingLevel, Type, type Schema } from '@google/genai';
import type {
  ClinicalAssessmentInput,
  DiagnosisProtocolResponse,
  PatientContext,
  SuggestSymptomsResponse,
} from './types.js';

const SUGGEST_SYMPTOMS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    chiefComplaintSummary: {
      type: Type.STRING,
      description: 'Tóm tắt ngắn gọn bối cảnh bệnh nhân và triệu chứng chính theo ngôn ngữ y khoa.',
    },
    initialOrientation: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: 'Tên bệnh lý sơ bộ cần nghĩ tới.' },
          icd10: { type: Type.STRING, description: 'Mã bệnh ICD-10 tương ứng (VD: A97, J18.9, I21.9).' },
        },
        required: ['name', 'icd10'],
      },
      description: '3 đến 4 hướng chẩn đoán sơ bộ kèm mã ICD-10 dựa trên triệu chứng chính và dịch tễ Việt Nam.',
    },
    redFlags: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING, description: 'Tên dấu hiệu nguy hiểm/cờ đỏ cần loại trừ gấp.' },
          reason: { type: Type.STRING, description: 'Lý do lâm sàng vì sao dấu hiệu này nguy hiểm.' },
        },
        required: ['id', 'label', 'reason'],
      },
      description: '3 đến 5 dấu hiệu cờ đỏ cần hỏi và kiểm tra ngay.',
    },
    symptomGroups: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          groupName: { type: Type.STRING, description: 'Tên nhóm triệu chứng theo cơ quan hoặc hội chứng.' },
          symptoms: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING, description: 'Tên triệu chứng kèm theo rõ ràng để bác sĩ tick chọn.' },
                clinicalHint: { type: Type.STRING, description: 'Ý nghĩa lâm sàng ngắn gọn.' },
                relatedConditions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['id', 'name', 'clinicalHint', 'relatedConditions'],
            },
          },
        },
        required: ['groupName', 'symptoms'],
      },
      description: '2 đến 4 nhóm triệu chứng kèm theo quan trọng giúp phân biệt các bệnh lý nghi ngờ.',
    },
    suggestedExamItems: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          organ: { type: Type.STRING, description: 'Cơ quan khám (Tim mạch, Hô hấp, Bụng, Thần kinh, Da niêm mạc...)' },
          finding: { type: Type.STRING, description: 'Dấu hiệu thực thể cần khám tìm trên bệnh nhân.' },
          significance: { type: Type.STRING, description: 'Ý nghĩa khi dấu hiệu này dương tính.' },
        },
        required: ['id', 'organ', 'finding', 'significance'],
      },
      description: '4 đến 6 hạng mục khám thực thể trọng tâm.',
    },
    suggestedLabs: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 đến 5 xét nghiệm / chẩn đoán hình ảnh ban đầu gợi ý.',
    },
  },
  required: [
    'chiefComplaintSummary',
    'initialOrientation',
    'redFlags',
    'symptomGroups',
    'suggestedExamItems',
    'suggestedLabs',
  ],
};

const DIAGNOSIS_PROTOCOL_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    clinicalSummary: {
      type: Type.STRING,
      description: 'Tóm tắt bệnh án súc tích theo chuẩn hồ sơ bệnh án Việt Nam.',
    },
    triageLevel: {
      type: Type.STRING,
      enum: ['CẤP CỨU / NGUY KỊCH', 'THEO DÕI SÁT / NHẬP VIỆN', 'NGOẠI TRÚ / THEO DÕI'],
      description: 'Phân tầng mức độ khẩn cấp xử trí.',
    },
    triageReason: {
      type: Type.STRING,
      description: 'Lý do phân tầng mức độ nặng/cấp cứu.',
    },
    primaryDiagnosis: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: 'Tên chẩn đoán xác định/sơ bộ chính.' },
        icd10: { type: Type.STRING, description: 'Mã bệnh chính chuẩn ICD-10 (VD: A97.0, I63.9, J18.9).' },
        icd10Description: { type: Type.STRING, description: 'Tên danh mục bệnh theo bảng phân loại ICD-10 Bộ Y tế.' },
        confidence: {
          type: Type.STRING,
          enum: ['Cao', 'Trung bình', 'Cần xác định thêm'],
        },
        severityOrStage: { type: Type.STRING, description: 'Phân độ nặng/giai đoạn bệnh theo thang điểm hoặc phân loại Bộ Y tế.' },
        reasoning: { type: Type.STRING, description: 'Lập luận chẩn đoán kết nối triệu chứng, sinh hiệu và khám thực thể.' },
      },
      required: ['name', 'icd10', 'icd10Description', 'confidence', 'severityOrStage', 'reasoning'],
    },
    secondaryDiagnoses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: 'Tên bệnh kèm theo, bệnh nền hoặc biến chứng.' },
          icd10: { type: Type.STRING, description: 'Mã ICD-10 của bệnh kèm theo/biến chứng.' },
          note: { type: Type.STRING, description: 'Ghi chú ngắn mối liên quan hoặc lưu ý điều trị.' },
        },
        required: ['name', 'icd10', 'note'],
      },
      description: 'Danh sách bệnh kèm theo, bệnh nền hoặc biến chứng kèm mã ICD-10 (trả về mảng rỗng nếu không có).',
    },
    differentialDiagnoses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          icd10: { type: Type.STRING },
          reasoning: { type: Type.STRING },
          howToRuleOut: { type: Type.STRING },
        },
        required: ['name', 'icd10', 'reasoning', 'howToRuleOut'],
      },
    },
    recommendedWorkup: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          tests: { type: Type.ARRAY, items: { type: Type.STRING } },
          purpose: { type: Type.STRING },
        },
        required: ['category', 'tests', 'purpose'],
      },
    },
    initialManagement: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          step: { type: Type.STRING },
          action: { type: Type.STRING },
          urgency: {
            type: Type.STRING,
            enum: ['Ngay lập tức', 'Ưu tiên', 'Thường quy'],
          },
        },
        required: ['step', 'action', 'urgency'],
      },
    },
    bytProtocol: {
      type: Type.OBJECT,
      properties: {
        guidelineReference: {
          type: Type.STRING,
          description: 'Tên Hướng dẫn chẩn đoán và điều trị của Bộ Y tế Việt Nam liên quan (nêu số Quyết định nếu chắc chắn, không bịa đặt số hiệu nếu không chắc chắn).',
        },
        treatmentPrinciples: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        medications: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              drugName: { type: Type.STRING },
              indication: { type: Type.STRING },
              dosage: { type: Type.STRING },
              routeAndDuration: { type: Type.STRING },
              contraindicationsOrNotes: { type: Type.STRING },
            },
            required: ['drugName', 'indication', 'dosage', 'routeAndDuration', 'contraindicationsOrNotes'],
          },
        },
        nonPharmacological: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        monitoringAndFollowUp: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        hospitalizationCriteria: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: [
        'guidelineReference',
        'treatmentPrinciples',
        'medications',
        'nonPharmacological',
        'monitoringAndFollowUp',
        'hospitalizationCriteria',
      ],
    },
    patientEducation: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    medicalDisclaimer: {
      type: Type.STRING,
    },
  },
  required: [
    'clinicalSummary',
    'triageLevel',
    'triageReason',
    'primaryDiagnosis',
    'secondaryDiagnoses',
    'differentialDiagnoses',
    'recommendedWorkup',
    'initialManagement',
    'bytProtocol',
    'patientEducation',
    'medicalDisclaimer',
  ],
};

function formatPatientContext(patient: PatientContext): string {
  return [
    `- Tuổi: ${patient.age || 'Chưa cung cấp'}`,
    `- Giới tính: ${patient.gender}`,
    `- Cân nặng: ${patient.weightKg ? `${patient.weightKg} kg` : 'Chưa cung cấp'}`,
    `- Thai kỳ: ${patient.gender === 'Nữ' ? (patient.pregnant ? 'Đang mang thai' : 'Không') : 'Không áp dụng'}`,
    `- Thời gian khởi phát/Ngày bệnh: ${patient.duration || 'Chưa cung cấp'}`,
    `- Tiền sử bệnh nền: ${patient.medicalHistory || 'Chưa ghi nhận'}`,
    `- Dị ứng thuốc/thức ăn: ${patient.allergies || 'Chưa ghi nhận'}`,
  ].join('\n');
}

const FALLBACK_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-flash-latest'];

function isTransientOverloadError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('500') ||
    msg.includes('internal') ||
    msg.includes('timeout') ||
    msg.includes('aborted')
  );
}

function isThinkingConfigError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return msg.includes('thinking') && (msg.includes('400') || msg.includes('invalid'));
}

async function generateJsonWithResilience(params: {
  ai: GoogleGenAI;
  preferredModel: string;
  contents: string;
  systemInstruction: string;
  temperature: number;
  responseSchema: Schema;
  fastMode: boolean;
}): Promise<{ text: string; modelUsed: string }> {
  const candidates = [
    params.preferredModel,
    ...FALLBACK_MODELS.filter((m) => m !== params.preferredModel),
  ];

  let lastError: unknown;

  for (let i = 0; i < candidates.length; i++) {
    const model = candidates[i];
    const desiredLevel = params.fastMode ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW;

    try {
      const response = await params.ai.models.generateContent({
        model,
        contents: params.contents,
        config: {
          systemInstruction: params.systemInstruction,
          temperature: params.temperature,
          responseMimeType: 'application/json',
          responseSchema: params.responseSchema,
          thinkingConfig: { thinkingLevel: desiredLevel },
          abortSignal: AbortSignal.timeout(25000),
        },
      });
      if (!response.text) {
        throw new Error('Gemini API trả về nội dung rỗng.');
      }
      return { text: response.text, modelUsed: model };
    } catch (err) {
      lastError = err;

      // Nếu model không hỗ trợ thinkingLevel MINIMAL/LOW -> thử lại ngay không truyền thinkingConfig
      if (isThinkingConfigError(err)) {
        try {
          const retryRes = await params.ai.models.generateContent({
            model,
            contents: params.contents,
            config: {
              systemInstruction: params.systemInstruction,
              temperature: params.temperature,
              responseMimeType: 'application/json',
              responseSchema: params.responseSchema,
              abortSignal: AbortSignal.timeout(25000),
            },
          });
          if (!retryRes.text) {
            throw new Error('Gemini API trả về nội dung rỗng.');
          }
          return { text: retryRes.text, modelUsed: model };
        } catch (retryErr) {
          lastError = retryErr;
          if (!isTransientOverloadError(retryErr)) {
            if (i > 0) continue;
            throw retryErr;
          }
          continue;
        }
      }

      if (!isTransientOverloadError(err)) {
        if (i > 0) continue;
        throw err;
      }
      // Quá tải/timeout -> chuyển ngay sang model dự phòng nhanh tiếp theo
    }
  }

  throw lastError;
}

export async function generateSymptomSuggestionsWithGemini(params: {
  apiKey: string;
  model: string;
  chiefComplaint: string;
  patient: PatientContext;
  fastMode?: boolean;
}): Promise<SuggestSymptomsResponse> {
  const ai = new GoogleGenAI({ apiKey: params.apiKey });

  const systemInstruction = `Bạn là Hệ thống Hỗ trợ Quyết định Lâm sàng (CDSS) cho bác sĩ Việt Nam.
Phân tích triệu chứng chính và trả về JSON ngắn gọn, súc tích (mỗi mục 1 câu ngắn):
- 3–4 hướng chẩn đoán sơ bộ kèm mã bệnh ICD-10 (ưu tiên bệnh thường gặp & cấp cứu tại VN).
- 3–4 dấu hiệu CỜ ĐỎ cần loại trừ ngay.
- 2–3 nhóm triệu chứng kèm theo (mỗi nhóm 3–4 triệu chứng) để bác sĩ tick chọn.
- 4–5 mục khám thực thể trọng tâm.
- 3–4 cận lâm sàng ban đầu.`;

  const prompt = `Bệnh nhân:\n${formatPatientContext(params.patient)}\nTriệu chứng chính: "${params.chiefComplaint}"`;

  const { text, modelUsed } = await generateJsonWithResilience({
    ai,
    preferredModel: params.model,
    contents: prompt,
    systemInstruction,
    temperature: 0.2,
    responseSchema: SUGGEST_SYMPTOMS_SCHEMA,
    fastMode: params.fastMode ?? true,
  });

  const parsed = JSON.parse(text) as Omit<SuggestSymptomsResponse, 'mode' | 'modelUsed'>;
  return {
    ...parsed,
    mode: 'gemini',
    modelUsed,
  };
}

export async function generateDiagnosisAndProtocolWithGemini(params: {
  apiKey: string;
  model: string;
  input: ClinicalAssessmentInput;
  fastMode?: boolean;
}): Promise<DiagnosisProtocolResponse> {
  const ai = new GoogleGenAI({ apiKey: params.apiKey });
  const { input } = params;

  const systemInstruction = `Bạn là Hệ thống Hỗ trợ Quyết định Lâm sàng (CDSS) cho bác sĩ Việt Nam.
Tổng hợp dữ liệu ca bệnh và trả về JSON súc tích, thực chiến, chuẩn bệnh án Bộ Y tế:
1. Tóm tắt bệnh án gọn (2–3 câu).
2. Phân tầng cấp cứu (Triage) chính xác.
3. Chẩn đoán bệnh chính chuẩn ICD-10 (kèm mã ICD-10 và tên bệnh theo ICD-10) + phân độ nặng + lập luận ngắn gọn.
4. Bệnh kèm theo / bệnh nền / biến chứng kèm mã ICD-10 (nếu có trong tiền sử hoặc diễn biến).
5. 2–3 chẩn đoán phân biệt kèm mã ICD-10 & cách loại trừ.
6. Cận lâm sàng cần làm ngay.
7. Xử trí ban đầu theo thứ tự ưu tiên.
8. PHÁC ĐỒ ĐIỀU TRỊ THEO BỘ Y TẾ VIỆT NAM:
   - Nêu đúng tên Hướng dẫn Bộ Y tế VN (chỉ ghi số QĐ nếu chắc chắn).
   - Nguyên tắc điều trị, thuốc cụ thể (tính liều theo cân nặng/tuổi/thai kỳ/dị ứng nếu có), chăm sóc, theo dõi & tiêu chuẩn nhập viện.`;

  const prompt = `CA BỆNH:
1. Cơ địa:
${formatPatientContext(input.patient)}
2. Triệu chứng chính: ${input.chiefComplaint}
3. Triệu chứng CÓ (+): ${input.selectedSymptoms.join('; ') || 'Không'}${input.additionalSymptoms ? `; ${input.additionalSymptoms}` : ''}
4. Triệu chứng KHÔNG (-): ${input.negativeSymptoms.join('; ') || 'Không'}
5. Sinh hiệu: M ${input.vitals.pulse || '—'}, HA ${input.vitals.bp || '—'}, T° ${input.vitals.temp || '—'}, NT ${input.vitals.respRate || '—'}, SpO2 ${input.vitals.spo2 || '—'}%, Tri giác: ${input.vitals.consciousness || '—'}
6. Khám thực thể: ${input.selectedExamFindings.join('; ') || '—'}${input.examNotes ? `; ${input.examNotes}` : ''}
7. CLS đã có: ${input.existingLabs || 'Chưa có'}`;

  const { text, modelUsed } = await generateJsonWithResilience({
    ai,
    preferredModel: params.model,
    contents: prompt,
    systemInstruction,
    temperature: 0.15,
    responseSchema: DIAGNOSIS_PROTOCOL_SCHEMA,
    fastMode: params.fastMode ?? true,
  });

  const parsed = JSON.parse(text) as Omit<DiagnosisProtocolResponse, 'mode' | 'modelUsed'>;
  return {
    ...parsed,
    mode: 'gemini',
    modelUsed,
  };
}
