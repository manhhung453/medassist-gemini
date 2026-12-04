import type {
  ClinicalAssessmentInput,
  DiagnosisProtocolResponse,
  PatientContext,
  SuggestSymptomsResponse,
} from './types.js';

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function buildDemoSymptomSuggestions(
  chiefComplaint: string,
  patient: PatientContext
): SuggestSymptomsResponse {
  const q = normalize(chiefComplaint);

  if (q.includes('nguc') || q.includes('tim') || q.includes('hoi hop')) {
    return {
      mode: 'demo',
      modelUsed: 'demo-clinical-engine',
      chiefComplaintSummary: `Bệnh nhân (${patient.age || 'chưa rõ tuổi'}, ${patient.gender}) vào viện với triệu chứng chính: "${chiefComplaint}". Cần ưu tiên loại trừ các nguyên nhân tim mạch và hô hấp cấp tính đe dọa tính mạng.`,
      initialOrientation: [
        { name: 'Hội chứng vành cấp (NMCT / Đau thắt ngực KÔĐ)', icd10: 'I24.9' },
        { name: 'Thuyên tắc động mạch phổi cấp', icd10: 'I26.9' },
        { name: 'Bóc tách động mạch chủ ngực', icd10: 'I71.0' },
        { name: 'Tràn khí màng phổi / Viêm màng phổi', icd10: 'J93.9' },
        { name: 'Trào ngược dạ dày - thực quản (GERD)', icd10: 'K21.9' },
      ],
      redFlags: [
        {
          id: 'rf-chest-1',
          label: 'Đau ngực dữ dội kiểu đè nén, bóp nghẹt sau xương ức > 15–20 phút',
          reason: 'Gợi ý nhồi máu cơ tim cấp cần đo ECG trong vòng 10 phút.',
        },
        {
          id: 'rf-chest-2',
          label: 'Vã mồ hôi lạnh, tụt huyết áp, choáng váng hoặc ngất',
          reason: 'Dấu hiệu sốc tim hoặc rối loạn huyết động nặng.',
        },
        {
          id: 'rf-chest-3',
          label: 'Khó thở đột ngột, tím tái, đau ngực kiểu màng phổi',
          reason: 'Cảnh báo thuyên tắc phổi hoặc tràn khí màng phổi áp lực.',
        },
      ],
      symptomGroups: [
        {
          groupName: 'Đặc điểm cơn đau ngực & Tim mạch',
          symptoms: [
            {
              id: 's-c1',
              name: 'Đau lan lên vai trái, cánh tay trái, cổ hoặc hàm dưới',
              clinicalHint: 'Hướng lan kinh điển của thiếu máu cơ tim',
              relatedConditions: ['Hội chứng vành cấp'],
            },
            {
              id: 's-c2',
              name: 'Cảm giác đè nặng, thắt chặt sau xương ức',
              clinicalHint: 'Tính chất đau nội tạng điển hình',
              relatedConditions: ['Đau thắt ngực', 'NMCT cấp'],
            },
            {
              id: 's-c3',
              name: 'Đau tăng khi gắng sức, giảm khi nghỉ hoặc ngậm Nitroglycerin',
              clinicalHint: 'Gợi ý cơn đau thắt ngực ổn định / thiếu máu cơ tim',
              relatedConditions: ['Bệnh mạch vành mạn'],
            },
            {
              id: 's-c4',
              name: 'Đau chói như dao đâm, lan ra sau lưng đột ngột',
              clinicalHint: 'Cần loại trừ bóc tách động mạch chủ',
              relatedConditions: ['Bóc tách ĐMC'],
            },
            {
              id: 's-c5',
              name: 'Hồi hộp đánh trống ngực, mạch không đều',
              clinicalHint: 'Gợi ý rối loạn nhịp kèm theo',
              relatedConditions: ['Rung nhĩ', 'Ngoại tâm thu'],
            },
          ],
        },
        {
          groupName: 'Hô hấp & Toàn thân đi kèm',
          symptoms: [
            {
              id: 's-c6',
              name: 'Khó thở khi nằm hoặc khó thở gắng sức',
              clinicalHint: 'Dấu hiệu suy tim cấp hoặc phù phổi',
              relatedConditions: ['Suy tim cấp', 'Hội chứng vành cấp'],
            },
            {
              id: 's-c7',
              name: 'Vã mồ hôi lạnh, buồn nôn hoặc nôn',
              clinicalHint: 'Phản xạ thần kinh thực vật hay gặp trong NMCT vùng hoành',
              relatedConditions: ['NMCT cấp'],
            },
            {
              id: 's-c8',
              name: 'Ho khan hoặc ho ra máu nhẹ',
              clinicalHint: 'Cần cảnh giác thuyên tắc phổi hoặc viêm phổi',
              relatedConditions: ['Thuyên tắc phổi', 'Viêm phổi'],
            },
            {
              id: 's-c9',
              name: 'Ợ nóng, đau tăng sau ăn hoặc khi nằm ngay',
              clinicalHint: 'Hướng tới nguyên nhân thực quản - dạ dày',
              relatedConditions: ['GERD', 'Viêm loét dạ dày'],
            },
          ],
        },
      ],
      suggestedExamItems: [
        {
          id: 'ex-c1',
          organ: 'Tim mạch',
          finding: 'Nhịp tim nhanh / không đều, tiếng T1 T2 mờ hoặc có tiếng T3, âm thổi mới',
          significance: 'Đánh giá rối loạn nhịp và biến chứng cơ học/suy tim',
        },
        {
          id: 'ex-c2',
          organ: 'Hô hấp',
          finding: 'Ran ẩm 2 đáy phổi (Killip II trở lên)',
          significance: 'Phân độ suy tim cấp sau NMCT',
        },
        {
          id: 'ex-c3',
          organ: 'Mạch máu ngoại biên',
          finding: 'Chênh lệch huyết áp 2 tay > 20 mmHg hoặc sưng đau 1 bên bắp chân',
          significance: 'Gợi ý bóc tách ĐMC hoặc huyết khối tĩnh mạch sâu (DVT)',
        },
        {
          id: 'ex-c4',
          organ: 'Thành ngực',
          finding: 'Ấn đau khu trú vùng sụn sườn',
          significance: 'Hướng tới đau cơ xương khớp thành ngực',
        },
      ],
      suggestedLabs: [
        'Điện tâm đồ (ECG 12 chuyển đạo) cấp cứu tại giường (<10 phút)',
        'Troponin I hoặc Troponin T siêu nhạy (hs-cTn) giờ 0 và giờ 1–3',
        'X-quang ngực thẳng, D-dimer (nếu nghi thuyên tắc phổi)',
      ],
    };
  }

  if (q.includes('ho') || q.includes('kho tho') || q.includes('dom') || q.includes('phoi')) {
    return {
      mode: 'demo',
      modelUsed: 'demo-clinical-engine',
      chiefComplaintSummary: `Bệnh nhân (${patient.age || 'chưa rõ tuổi'}, ${patient.gender}) có triệu chứng chính liên quan đường hô hấp: "${chiefComplaint}". Cần phân biệt nhiễm khuẩn hô hấp dưới, đợt cấp bệnh phổi mạn và suy hô hấp cấp.`,
      initialOrientation: [
        { name: 'Viêm phổi mắc phải cộng đồng (CAP)', icd10: 'J18.9' },
        { name: 'Viêm phế quản cấp', icd10: 'J20.9' },
        { name: 'Đợt cấp bệnh phổi tắc nghẽn mạn tính (COPD)', icd10: 'J44.1' },
        { name: 'Lao phổi (nếu ho kéo dài > 2 tuần)', icd10: 'A15.0' },
      ],
      redFlags: [
        {
          id: 'rf-r1',
          label: 'Nhịp thở ≥ 30 lần/phút, SpO₂ < 92%, co kéo cơ hô hấp phụ',
          reason: 'Dấu hiệu suy hô hấp cấp cần hỗ trợ oxy và xem xét nhập viện/ICU.',
        },
        {
          id: 'rf-r2',
          label: 'Rối loạn tri giác mới xuất hiện (lú lẫn, lơ mơ)',
          reason: 'Tiêu chí nặng trong thang điểm CURB-65.',
        },
        {
          id: 'rf-r3',
          label: 'Huyết áp tâm thu < 90 mmHg hoặc tâm trương ≤ 60 mmHg',
          reason: 'Nguy cơ sốc nhiễm khuẩn từ ổ nhiễm trùng phổi.',
        },
      ],
      symptomGroups: [
        {
          groupName: 'Triệu chứng Hô hấp',
          symptoms: [
            {
              id: 's-r1',
              name: 'Ho khạc đờm vàng, xanh hoặc đờm màu rỉ sắt',
              clinicalHint: 'Gợi ý nhiễm khuẩn phế quản - phổi',
              relatedConditions: ['Viêm phổi cộng đồng', 'Viêm phế quản cấp'],
            },
            {
              id: 's-r2',
              name: 'Đau ngực kiểu màng phổi (tăng khi hít sâu hoặc ho)',
              clinicalHint: 'Tổn thương nhu mô sát màng phổi hoặc tràn dịch màng phổi',
              relatedConditions: ['Viêm phổi thùy'],
            },
            {
              id: 's-r3',
              name: 'Khò khè, nặng ngực, khó thở thì thở ra',
              clinicalHint: 'Hội chứng tắc nghẽn đường thở',
              relatedConditions: ['Hen phế quản', 'Đợt cấp COPD'],
            },
            {
              id: 's-r4',
              name: 'Ho ra máu hoặc khạc đờm dây máu',
              clinicalHint: 'Cần loại trừ lao phổi, giãn phế quản, u phổi',
              relatedConditions: ['Lao phổi', 'Giãn phế quản'],
            },
          ],
        },
        {
          groupName: 'Toàn thân & Nhiễm trùng',
          symptoms: [
            {
              id: 's-r5',
              name: 'Sốt cao ≥ 38.5°C kèm rét run',
              clinicalHint: 'Gợi ý viêm phổi do vi khuẩn điển hình (phế cầu)',
              relatedConditions: ['Viêm phổi cộng đồng'],
            },
            {
              id: 's-r6',
              name: 'Mệt mỏi, chán ăn, đau mỏi người',
              clinicalHint: 'Hội chứng nhiễm trùng toàn thân hoặc nhiễm virus',
              relatedConditions: ['Cúm', 'Viêm phổi không điển hình'],
            },
            {
              id: 's-r7',
              name: 'Sụt cân, sốt nhẹ về chiều, ra mồ hôi trộm ban đêm',
              clinicalHint: 'Hội chứng nhiễm lao chung',
              relatedConditions: ['Lao phổi'],
            },
          ],
        },
      ],
      suggestedExamItems: [
        {
          id: 'ex-r1',
          organ: 'Hô hấp',
          finding: 'Ran nổ khu trú hoặc ran ẩm 1 bên phổi',
          significance: 'Dấu hiệu thực thể đặc trưng của viêm phổi',
        },
        {
          id: 'ex-r2',
          organ: 'Hô hấp',
          finding: 'Hội chứng đông đặc (rung thanh tăng, gõ đục, rì rào phế nang giảm)',
          significance: 'Gợi ý viêm phổi thùy',
        },
        {
          id: 'ex-r3',
          organ: 'Hô hấp',
          finding: 'Ran rít, ran ngáy lan tỏa 2 phế trường',
          significance: 'Co thắt phế quản (Hen/COPD/Viêm phế quản co thắt)',
        },
      ],
      suggestedLabs: [
        'X-quang ngực thẳng',
        'Công thức máu, CRP / Procalcitonin',
        'Nhuộm Gram, cấy đờm hoặc AFB đờm (nếu ho > 2 tuần)',
      ],
    };
  }

  // Mặc định: Sốt / Sốt xuất huyết / Nhiễm siêu vi
  return {
    mode: 'demo',
    modelUsed: 'demo-clinical-engine',
    chiefComplaintSummary: `Bệnh nhân (${patient.age || 'chưa rõ tuổi'}, ${patient.gender}) vào viện vì "${chiefComplaint}". Ở bối cảnh dịch tễ Việt Nam, cần sàng lọc kỹ Sốt xuất huyết Dengue, nhiễm khuẩn huyết, cúm và các ổ nhiễm trùng khu trú.`,
    initialOrientation: [
      { name: 'Sốt xuất huyết Dengue', icd10: 'A97' },
      { name: 'Nhiễm siêu vi / Cúm mùa', icd10: 'J11.1' },
      { name: 'Nhiễm khuẩn đường tiết niệu', icd10: 'N39.0' },
      { name: 'Nhiễm khuẩn huyết', icd10: 'A41.9' },
    ],
    redFlags: [
      {
        id: 'rf-f1',
        label: 'Đau bụng nhiều vùng hạ sườn phải / thượng vị hoặc nôn ói liên tục',
        reason: 'Dấu hiệu cảnh báo nặng của Sốt xuất huyết Dengue (thoát huyết tương / tổn thương gan).',
      },
      {
        id: 'rf-f2',
        label: 'Vật vã, bứt rứt hoặc li bì, tay chân lạnh ẩm, mạch nhanh nhỏ',
        reason: 'Cảnh báo Sốc Dengue hoặc Sốc nhiễm khuẩn.',
      },
      {
        id: 'rf-f3',
        label: 'Xuất huyết niêm mạc (chảy máu chân răng, chảy máu cam, nôn ra máu, rong kinh)',
        reason: 'Nguy cơ giảm tiểu cầu nặng / rối loạn đông máu.',
      },
    ],
    symptomGroups: [
      {
        groupName: 'Triệu chứng đặc trưng gợi ý Dengue / Nhiễm siêu vi',
        symptoms: [
          {
            id: 's-f1',
            name: 'Đau đầu dữ dội vùng trán, đau nhức hai hốc mắt',
            clinicalHint: 'Triệu chứng điển hình giai đoạn sốt của Dengue',
            relatedConditions: ['Sốt xuất huyết Dengue'],
          },
          {
            id: 's-f2',
            name: 'Đau mỏi cơ, đau khớp toàn thân ("sốt gãy xương")',
            clinicalHint: 'Thường gặp trong Dengue hoặc Cúm',
            relatedConditions: ['Sốt xuất huyết Dengue', 'Cúm'],
          },
          {
            id: 's-f3',
            name: 'Chấm xuất huyết dưới da, mảng bầm tím tự nhiên',
            clinicalHint: 'Gợi ý giảm tiểu cầu / tăng tính thấm thành mạch',
            relatedConditions: ['Sốt xuất huyết Dengue'],
          },
          {
            id: 's-f4',
            name: 'Chán ăn, buồn nôn, nôn',
            clinicalHint: 'Cần theo dõi khả năng bù dịch đường uống',
            relatedConditions: ['Sốt xuất huyết Dengue', 'Viêm dạ dày ruột'],
          },
        ],
      },
      {
        groupName: 'Triệu chứng định khu ổ nhiễm trùng khác',
        symptoms: [
          {
            id: 's-f5',
            name: 'Đau họng, ho, chảy mũi',
            clinicalHint: 'Hướng tới nhiễm khuẩn hô hấp trên / Cúm',
            relatedConditions: ['Viêm họng cấp', 'Cúm mùa'],
          },
          {
            id: 's-f6',
            name: 'Tiểu buốt, tiểu rắt, đau hông lưng',
            clinicalHint: 'Cần loại trừ nhiễm khuẩn tiết niệu / viêm đài bể thận',
            relatedConditions: ['Nhiễm khuẩn tiết niệu'],
          },
          {
            id: 's-f7',
            name: 'Tiêu lỏng nhiều lần hoặc đau hố chậu phải',
            clinicalHint: 'Hướng tới nhiễm trùng tiêu hóa hoặc viêm ruột thừa',
            relatedConditions: ['Viêm ruột cấp', 'Viêm ruột thừa'],
          },
        ],
      },
    ],
    suggestedExamItems: [
      {
        id: 'ex-f1',
        organ: 'Da niêm mạc',
        finding: 'Nghiệm pháp dây thắt (Lacet) dương tính hoặc có ban xuất huyết dưới da',
        significance: 'Hỗ trợ chẩn đoán lâm sàng Sốt xuất huyết Dengue',
      },
      {
        id: 'ex-f2',
        organ: 'Bụng',
        finding: 'Gan to (> 2cm dưới bờ sườn) hoặc ấn đau vùng hạ sườn phải',
        significance: 'Dấu hiệu cảnh báo nặng trong Sốt xuất huyết Dengue',
      },
      {
        id: 'ex-f3',
        organ: 'Tuần hoàn ngoại biên',
        finding: 'Thời gian đổ đầy mao mạch (CRT) > 2 giây, chi lạnh, huyết áp kẹt (≤ 20 mmHg)',
        significance: 'Phát hiện sớm tiền sốc / sốc giảm thể tích',
      },
      {
        id: 'ex-f4',
        organ: 'Họng - Phổi',
        finding: 'Amidan sưng đỏ có hốc mủ hoặc phổi có ran ẩm',
        significance: 'Tìm ổ nhiễm khuẩn khu trú để cân nhắc kháng sinh',
      },
    ],
    suggestedLabs: [
      'Tổng phân tích tế bào máu (theo dõi Hematocrit và Tiểu cầu)',
      'Test nhanh Dengue NS1Ag (ngày 1–5) hoặc IgM/IgG',
      'Men gan AST/ALT, Creatinin, CRP (khi cần phân biệt nhiễm khuẩn)',
    ],
  };
}

export function buildDemoDiagnosisReport(
  input: ClinicalAssessmentInput
): DiagnosisProtocolResponse {
  const q = normalize(
    `${input.chiefComplaint} ${input.selectedSymptoms.join(' ')} ${input.selectedExamFindings.join(' ')}`
  );
  const weight = parseFloat(input.patient.weightKg) || 60;

  if (q.includes('nguc') || q.includes('xương ức') || q.includes('vành') || q.includes('vai trai')) {
    return {
      mode: 'demo',
      modelUsed: 'demo-clinical-engine',
      clinicalSummary: `Bệnh nhân ${input.patient.gender}, ${input.patient.age || 'trưởng thành'} nhập viện vì "${input.chiefComplaint}". Triệu chứng ghi nhận: ${input.selectedSymptoms.join(', ') || 'đau ngực cấp'}. Sinh hiệu: Mạch ${input.vitals.pulse || '—'} l/p, HA ${input.vitals.bp || '—'} mmHg, SpO₂ ${input.vitals.spo2 || '—'}%. Khám thực thể: ${input.selectedExamFindings.join('; ') || input.examNotes || 'chưa ghi nhận bất thường đặc hiệu'}.`,
      triageLevel: 'CẤP CỨU / NGUY KỊCH',
      triageReason: 'Đau ngực cấp có yếu tố nguy cơ tim mạch cần xử trí theo quy trình cấp cứu mạch vành trong 10 phút đầu.',
      primaryDiagnosis: {
        name: 'Theo dõi Hội chứng động mạch vành cấp (ACS)',
        icd10: 'I24.9',
        icd10Description: 'Bệnh tim thiếu máu cục bộ cấp tính, không đặc hiệu (theo dõi NMCT cấp I21.9)',
        confidence: 'Cao',
        severityOrStage: 'Cần phân tầng ST chênh lên (STEMI) hay không ST chênh lên (NSTEMI/Đau thắt ngực KÔĐ) qua ECG ngay',
        reasoning: 'Tính chất đau ngực sau xương ức kèm triệu chứng thực vật hoặc hướng lan gợi ý thiếu máu cơ tim cấp.',
      },
      secondaryDiagnoses: input.patient.medicalHistory
        ? [
            {
              name: input.patient.medicalHistory,
              icd10: 'Z87 / Bệnh nền',
              note: 'Cần phối hợp kiểm soát ổn định song song với xử trí mạch vành cấp.',
            },
          ]
        : [],
      differentialDiagnoses: [
        {
          name: 'Thuyên tắc động mạch phổi cấp',
          icd10: 'I26.9',
          reasoning: 'Cũng gây đau ngực và khó thở đột ngột.',
          howToRuleOut: 'Đánh giá thang điểm Wells, D-dimer, CT mạch máu phổi nếu nghi ngờ.',
        },
        {
          name: 'Bóc tách động mạch chủ ngực',
          icd10: 'I71.0',
          reasoning: 'Đau ngực dữ dội đột ngột lan sau lưng.',
          howToRuleOut: 'So sánh huyết áp 2 tay, siêu âm tim tại giường, CTA động mạch chủ.',
        },
      ],
      recommendedWorkup: [
        {
          category: 'Thăm dò chức năng cấp cứu',
          tests: ['Điện tâm đồ 12 chuyển đạo (lặp lại mỗi 15–30 phút nếu ban đầu bình thường)', 'Siêu âm tim tại giường'],
          purpose: 'Xác định STEMI để tái tưới máu kịp thời (< 90–120 phút).',
        },
        {
          category: 'Xét nghiệm sinh hóa & Huyết học',
          tests: ['Troponin T/I siêu nhạy (0h và 1h/3h)', 'Công thức máu, Đông máu cơ bản, Điện giải đồ, Creatinin, Đường huyết, Bilan lipid'],
          purpose: 'Chẩn đoán hoại tử cơ tim và đánh giá chức năng thận trước khi dùng thuốc/cản quang.',
        },
      ],
      initialManagement: [
        {
          step: '1. Cấp cứu ban đầu (MONA có chọn lọc)',
          action: 'Bất động tại giường, mắc monitor theo dõi nhịp tim - SpO₂ - HA liên tục. Thở oxy nếu SpO₂ < 90% hoặc khó thở.',
          urgency: 'Ngay lập tức',
        },
        {
          step: '2. Đo ECG & Thiết lập đường truyền',
          action: 'Đo ECG 12 chuyển đạo trong vòng 10 phút đầu; đặt đường truyền tĩnh mạch ngoại biên.',
          urgency: 'Ngay lập tức',
        },
        {
          step: '3. Khởi động hội chẩn Tim mạch can thiệp',
          action: 'Nếu ECG có ST chênh lên (STEMI), kích hoạt quy trình tái tưới máu (PCI thì đầu hoặc tiêu sợi huyết nếu không thể chuyển PCI kịp).',
          urgency: 'Ngay lập tức',
        },
      ],
      bytProtocol: {
        guidelineReference: 'Hướng dẫn chẩn đoán và xử trí Hội chứng mạch vành cấp — Bộ Y tế Việt Nam (QĐ 5332/QĐ-BYT & cập nhật chuyên khoa Tim mạch)',
        treatmentPrinciples: [
          'Giảm đau ngực, giảm nhu cầu oxy cơ tim, chống ngưng tập tiểu cầu kép và chống đông sớm.',
          'Tái tưới máu mạch vành càng sớm càng tốt nếu là STEMI hoặc NSTEMI nguy cơ rất cao.',
          'Kiểm soát biến chứng rối loạn nhịp, suy tim cấp và sốc tim.',
        ],
        medications: [
          {
            drugName: 'Aspirin (Kháng kết tập tiểu cầu)',
            indication: 'Tất cả bệnh nhân nghi Hội chứng vành cấp nếu không có chống chỉ định.',
            dosage: 'Liều nạp 150 – 325 mg (nhai nuốt), sau đó duy trì 75 – 100 mg/ngày.',
            routeAndDuration: 'Đường uống (nhai ngay), duy trì kéo dài.',
            contraindicationsOrNotes: 'Chống chỉ định nếu đang xuất huyết tiêu hóa hoạt động hoặc dị ứng Aspirin nặng.',
          },
          {
            drugName: 'Ticagrelor hoặc Clopidogrel (Ức chế P2Y12)',
            indication: 'Phối hợp kháng tiểu cầu kép (DAPT).',
            dosage: 'Ticagrelor: nạp 180 mg (sau đó 90 mg x 2 lần/ngày) HOẶC Clopidogrel: nạp 300 – 600 mg (sau đó 75 mg/ngày).',
            routeAndDuration: 'Đường uống.',
            contraindicationsOrNotes: 'Thận trọng nguy cơ chảy máu; chọn liều theo chiến lược PCI hoặc bảo tồn.',
          },
          {
            drugName: 'Nitroglycerin ngậm dưới lưỡi / truyền tĩnh mạch',
            indication: 'Giảm đau thắt ngực khi huyết áp tâm thu ≥ 90 mmHg.',
            dosage: '0.4 mg ngậm dưới lưỡi mỗi 5 phút (tối đa 3 lần).',
            routeAndDuration: 'Ngậm dưới lưỡi hoặc xịt.',
            contraindicationsOrNotes: 'CHỐNG CHỈ ĐỊNH nếu HA tâm thu < 90 mmHg, nghi nhồi máu thất phải, hoặc mới dùng thuốc ức chế PDE-5 trong 24–48h.',
          },
          {
            drugName: 'Atorvastatin / Rosuvastatin liều cao',
            indication: 'Ổn định mảng xơ vữa sớm.',
            dosage: 'Atorvastatin 40 – 80 mg/ngày hoặc Rosuvastatin 20 – 40 mg/ngày.',
            routeAndDuration: 'Đường uống, khởi trị sớm trong 24 giờ.',
            contraindicationsOrNotes: 'Theo dõi men gan nếu có tiền sử bệnh gan.',
          },
        ],
        nonPharmacological: [
          'Nghỉ ngơi tuyệt đối tại giường trong giai đoạn cấp.',
          'Tránh gắng sức, lo âu; thở oxy liều thấp nếu thiếu oxy máu.',
        ],
        monitoringAndFollowUp: [
          'Theo dõi liên tục điện tim trên monitor phát hiện rung thất / nhịp nhanh thất.',
          'Đánh giá lại đau ngực, huyết động và động học men tim Troponin.',
        ],
        hospitalizationCriteria: [
          'Nhập viện cấp cứu / Khoa Hồi sức Tim mạch bắt buộc với mọi ca nghi Hội chứng vành cấp.',
          'Chuyển tuyến có đơn vị Tim mạch can thiệp ngay nếu cơ sở không có phòng Cathlab.',
        ],
      },
      patientEducation: [
        'Bệnh nhân và người nhà cần tuân thủ tuyệt đối bất động tại giường trong giai đoạn theo dõi.',
        'Kiểm soát các yếu tố nguy cơ lâu dài: bỏ thuốc lá, kiểm soát huyết áp, đường huyết, mỡ máu.',
      ],
      medicalDisclaimer:
        'Tài liệu tham khảo hỗ trợ quyết định lâm sàng (dữ liệu mẫu). Bác sĩ cần đọc trực tiếp ECG, kết quả Troponin và đối chiếu hướng dẫn chính thức của Bộ Y tế trước khi ra y lệnh.',
    };
  }

  if (q.includes('ho') || q.includes('phoi') || q.includes('dom') || q.includes('ran no')) {
    return {
      mode: 'demo',
      modelUsed: 'demo-clinical-engine',
      clinicalSummary: `Bệnh nhân ${input.patient.gender}, ${input.patient.age || 'trưởng thành'} đến khám vì "${input.chiefComplaint}". Triệu chứng kèm theo: ${input.selectedSymptoms.join(', ') || 'ho, sốt'}. Sinh hiệu: Mạch ${input.vitals.pulse || '—'}, HA ${input.vitals.bp || '—'}, Nhiệt độ ${input.vitals.temp || '—'}°C, Nhịp thở ${input.vitals.respRate || '—'} l/p, SpO₂ ${input.vitals.spo2 || '—'}%.`,
      triageLevel: 'THEO DÕI SÁT / NHẬP VIỆN',
      triageReason: 'Cần chụp X-quang ngực và chấm điểm CURB-65 để quyết định điều trị ngoại trú hay nhập viện nội trú.',
      primaryDiagnosis: {
        name: 'Viêm phổi mắc phải cộng đồng (CAP)',
        icd10: 'J18.9',
        icd10Description: 'Viêm phổi, không đặc hiệu (viêm phổi mắc phải cộng đồng)',
        confidence: 'Cao',
        severityOrStage: 'Đánh giá phân tầng theo thang điểm CURB-65 / PSI',
        reasoning: 'Triệu chứng nhiễm trùng hô hấp dưới cấp tính kết hợp dấu hiệu thực thể tại phổi.',
      },
      secondaryDiagnoses: input.patient.medicalHistory
        ? [
            {
              name: input.patient.medicalHistory,
              icd10: 'Bệnh nền',
              note: 'Cân nhắc yếu tố nguy cơ vi khuẩn kháng thuốc khi chọn kháng sinh.',
            },
          ]
        : [],
      differentialDiagnoses: [
        {
          name: 'Viêm phế quản cấp',
          icd10: 'J20.9',
          reasoning: 'Ho có đờm, sốt nhẹ nhưng X-quang không có tổn thương nhu mô phổi.',
          howToRuleOut: 'Chụp X-quang ngực thẳng không thấy hình ảnh thâm nhiễm mới.',
        },
        {
          name: 'Lao phổi',
          icd10: 'A15.0',
          reasoning: 'Cần nghĩ tới nếu ho kéo dài > 2 tuần, sốt nhẹ về chiều.',
          howToRuleOut: 'Xét nghiệm đờm tìm AFB / Xpert MTB/RIF và X-quang đỉnh phổi.',
        },
      ],
      recommendedWorkup: [
        {
          category: 'Chẩn đoán hình ảnh',
          tests: ['X-quang ngực thẳng'],
          purpose: 'Xác định đám mờ / thâm nhiễm phổi và biến chứng tràn dịch màng phổi.',
        },
        {
          category: 'Xét nghiệm máu & Vi sinh',
          tests: ['Công thức máu, CRP, Ure/Creatinin, Điện giải đồ', 'Nhuộm Gram và cấy đờm (nếu nhập viện)'],
          purpose: 'Đánh giá mức độ viêm, tính điểm CURB-65 (Ure > 7 mmol/L) và định hướng kháng sinh.',
        },
      ],
      initialManagement: [
        {
          step: '1. Đánh giá hô hấp & Oxy hóa máu',
          action: 'Đo SpO₂; cho thở oxy qua gọng kính nếu SpO₂ < 92–94% để duy trì mục tiêu 92–96% (88–92% nếu có COPD).',
          urgency: 'Ưu tiên',
        },
        {
          step: '2. Hạ sốt & Bù dịch',
          action: 'Hạ sốt bằng Paracetamol nếu sốt ≥ 38.5°C, bù nước điện giải đường uống hoặc truyền tĩnh mạch nếu ăn uống kém.',
          urgency: 'Ưu tiên',
        },
      ],
      bytProtocol: {
        guidelineReference: 'Hướng dẫn chẩn đoán và điều trị Viêm phổi mắc phải cộng đồng ở người lớn — Bộ Y tế Việt Nam (QĐ 4815/QĐ-BYT)',
        treatmentPrinciples: [
          'Khởi trị kháng sinh sớm theo kinh nghiệm dựa vào mức độ nặng (CURB-65) và nguy cơ vi khuẩn kháng thuốc.',
          'Điều trị triệu chứng: hạ sốt, long đờm, bù nước điện giải và đảm bảo thông khí.',
          'Đánh giá đáp ứng lâm sàng sau 48–72 giờ điều trị.',
        ],
        medications: [
          {
            drugName: 'Amoxicillin-Clavulanate (nhóm Beta-lactam)',
            indication: 'Kháng sinh nền cho Viêm phổi cộng đồng mức độ nhẹ – trung bình.',
            dosage: '1g (875/125 mg) uống mỗi 12 giờ (hoặc 1g x 3 lần/ngày đường tĩnh mạch nếu nhập viện).',
            routeAndDuration: 'Uống hoặc tiêm tĩnh mạch, liệu trình 5 – 7 ngày.',
            contraindicationsOrNotes: 'Khai thác kỹ tiền sử dị ứng Penicillin/Beta-lactam trước khi chỉ định.',
          },
          {
            drugName: 'Azithromycin hoặc Clarithromycin (nhóm Macrolid)',
            indication: 'Phối hợp phủ vi khuẩn không điển hình (Mycoplasma, Chlamydophila, Legionella).',
            dosage: 'Azithromycin 500 mg/ngày x 3–5 ngày hoặc Clarithromycin 500 mg x 2 lần/ngày.',
            routeAndDuration: 'Đường uống (hoặc truyền TM nếu nặng).',
            contraindicationsOrNotes: 'Thận trọng kéo dài khoảng QT trên ECG ở bệnh nhân tim mạch.',
          },
          {
            drugName: 'Paracetamol',
            indication: 'Hạ sốt, giảm đau ngực/mỏi người.',
            dosage: `10–15 mg/kg/lần (~${Math.round(weight * 12)} mg/lần, tối đa 500–1000 mg/lần ở người lớn), mỗi 4–6 giờ khi sốt ≥ 38.5°C.`,
            routeAndDuration: 'Đường uống, không quá 4g/ngày ở người lớn khỏe mạnh.',
            contraindicationsOrNotes: 'Giảm liều hoặc tránh nếu suy gan nặng.',
          },
        ],
        nonPharmacological: [
          'Uống đủ nước (1.5 – 2 lít/ngày giúp loãng đờm), nghỉ ngơi, ăn thức ăn dễ tiêu giàu dinh dưỡng.',
          'Tập ho khạc đờm hiệu quả, không tự ý dùng thuốc ức chế ho mạnh khi đang có nhiều đờm.',
        ],
        monitoringAndFollowUp: [
          'Theo dõi nhiệt độ, nhịp thở, SpO₂, mạch, huyết áp mỗi 6–8 giờ (nội trú) hoặc tái khám sau 48–72 giờ (ngoại trú).',
          'Nếu sốt không giảm sau 72h hoặc khó thở tăng, cần đánh giá lại X-quang và điều chỉnh kháng sinh.',
        ],
        hospitalizationCriteria: [
          'CURB-65 ≥ 2 điểm, SpO₂ < 92%, bệnh nhân lớn tuổi có nhiều bệnh nền mất bù hoặc không uống được thuốc.',
        ],
      },
      patientEducation: [
        'Uống kháng sinh đủ liều, đủ ngày theo đơn, không tự ý ngưng thuốc khi vừa hết sốt.',
        'Tái khám ngay nếu khó thở tăng, môi tím, sốt cao trở lại hoặc lơ mơ.',
      ],
      medicalDisclaimer:
        'Tài liệu tham khảo hỗ trợ quyết định lâm sàng (dữ liệu mẫu). Bác sĩ cần kiểm tra tiền sử dị ứng kháng sinh, chức năng gan thận và phác đồ kháng sinh địa phương của bệnh viện.',
    };
  }

  // Mặc định: Sốt xuất huyết Dengue theo QĐ 2760/QĐ-BYT
  const paracetamolDose = Math.min(1000, Math.round((weight * 12.5) / 50) * 50);
  return {
    mode: 'demo',
    modelUsed: 'demo-clinical-engine',
    clinicalSummary: `Bệnh nhân ${input.patient.gender}, ${input.patient.age || 'trưởng thành'} (cân nặng ${weight} kg), bệnh ngày ${input.patient.duration || 'thứ 3'}, nhập viện vì "${input.chiefComplaint}". Triệu chứng kèm theo ghi nhận: ${input.selectedSymptoms.join(', ') || 'đau đầu, đau mỏi người'}. Sinh hiệu: Mạch ${input.vitals.pulse || '—'}, HA ${input.vitals.bp || '—'}, Nhiệt độ ${input.vitals.temp || '—'}°C. Khám thực thể: ${input.selectedExamFindings.join('; ') || input.examNotes || 'chưa ghi nhận dấu hiệu xuất huyết nặng'}.`,
    triageLevel: 'THEO DÕI SÁT / NHẬP VIỆN',
    triageReason: 'Giai đoạn ngày 3–7 của Sốt xuất huyết Dengue dễ chuyển sang giai đoạn nguy hiểm (thoát huyết tương, giảm tiểu cầu). Cần làm công thức máu đánh giá Hct và tiểu cầu.',
    primaryDiagnosis: {
      name: 'Theo dõi Sốt xuất huyết Dengue',
      icd10: 'A97.0',
      icd10Description: 'Sốt xuất huyết Dengue không có dấu hiệu cảnh báo (theo dõi chuyển độ A97.1)',
      confidence: 'Cao',
      severityOrStage: 'Cần xác định có Dấu hiệu cảnh báo hay không dựa trên khám bụng, nôn ói và Hematocrit/Tiểu cầu',
      reasoning: 'Sốt cao cấp tính kèm đau đầu/hốc mắt/đau cơ trong vùng dịch tễ lưu hành phù hợp bệnh cảnh Dengue.',
    },
    secondaryDiagnoses: input.patient.medicalHistory
      ? [
          {
            name: input.patient.medicalHistory,
            icd10: 'Bệnh nền',
            note: 'Nhóm bệnh nhân cần theo dõi sát hơn và cân nhắc chỉ định nhập viện sớm.',
          },
        ]
      : [],
    differentialDiagnoses: [
      {
        name: 'Nhiễm siêu vi hô hấp / Cúm mùa',
        icd10: 'J11.1',
        reasoning: 'Cũng gây sốt cao, đau mỏi cơ và đau đầu những ngày đầu.',
        howToRuleOut: 'Làm Test nhanh NS1Ag Dengue và Test Cúm; theo dõi diễn biến tiểu cầu/Hct.',
      },
      {
        name: 'Nhiễm khuẩn huyết / Nhiễm trùng đường tiết niệu',
        icd10: 'A41.9 / N39.0',
        reasoning: 'Gây sốt cao rét run, có thể gây tụt huyết áp và giảm tiểu cầu.',
        howToRuleOut: 'Tổng phân tích nước tiểu, CRP/Procalcitonin, cấy máu nếu sốt rét run hoặc BC tăng cao.',
      },
    ],
    recommendedWorkup: [
      {
        category: 'Xét nghiệm huyết học & Huyết thanh',
        tests: [
          'Tổng phân tích tế bào máu (Hematocrit, Bạch cầu, Tiểu cầu) mỗi ngày từ ngày thứ 3',
          'Test nhanh Dengue NS1Ag (nếu ngày 1–5) hoặc IgM/IgG (từ ngày 5)',
        ],
        purpose: 'Chẩn đoán xác định Dengue và phát hiện sớm cô đặc máu (Hct tăng ≥ 20%) hoặc giảm tiểu cầu.',
      },
      {
        category: 'Sinh hóa & Hình ảnh (nếu có dấu hiệu cảnh báo)',
        tests: ['AST, ALT, Creatinin, Albumin máu', 'Siêu âm bụng và màng phổi'],
        purpose: 'Đánh giá tổn thương gan và phát hiện dịch ổ bụng / tràn dịch màng phổi do thoát huyết tương.',
      },
    ],
    initialManagement: [
      {
        step: '1. Đánh giá huyết động & Dấu hiệu cảnh báo',
        action: 'Đo huyết áp, đếm mạch, kiểm tra chi ấm/lạnh, CRT, khám gan to/đau bụng. Nếu có tụt/kẹt huyết áp → xử trí chống sốc ngay theo phác đồ.',
        urgency: 'Ngay lập tức',
      },
      {
        step: '2. Hạ sốt an toàn & Bù dịch sớm',
        action: 'Chỉ hạ sốt bằng Paracetamol; khuyến khích uống Oresol/nước trái cây liên tục nếu chưa có chỉ định truyền dịch.',
        urgency: 'Ưu tiên',
      },
    ],
    bytProtocol: {
      guidelineReference: 'Hướng dẫn chẩn đoán, điều trị Sốt xuất huyết Dengue — Bộ Y tế Việt Nam (Quyết định số 2760/QĐ-BYT ngày 04/07/2023)',
      treatmentPrinciples: [
        'Phần lớn điều trị triệu chứng và bù dịch theo dõi sát, KHÔNG tự ý dùng kháng sinh hay corticoid.',
        'CHỐNG CHỈ ĐỊNH tuyệt đối Aspirin, Ibuprofen, nhóm NSAIDs vì nguy cơ xuất huyết tiêu hóa nặng và toan máu.',
        'Theo dõi sát giai đoạn nguy hiểm (ngày 3 đến ngày 7) khi bệnh nhân bắt đầu giảm sốt.',
      ],
      medications: [
        {
          drugName: 'Paracetamol (Acetaminophen)',
          indication: 'Hạ sốt khi nhiệt độ ≥ 38.5°C và giảm đau đầu, đau cơ.',
          dosage: `10–15 mg/kg/lần (~${paracetamolDose} mg/lần với cân nặng ${weight} kg), cách nhau mỗi 4–6 giờ. Tổng liều tối đa không quá 60 mg/kg/24h.`,
          routeAndDuration: 'Đường uống.',
          contraindicationsOrNotes: 'Theo dõi men gan; không dùng phối hợp các thuốc hạ sốt NSAIDs (Ibuprofen, Aspirin, Diclofenac).',
        },
        {
          drugName: 'Dung dịch Oresol (ORS áp lực thẩm thấu thấp)',
          indication: 'Bù nước và điện giải đường uống cho ca chưa sốc, còn uống được.',
          dosage: 'Uống từng ngụm nhỏ liên tục theo nhu cầu (khoảng 1.5 – 2.5 lít/ngày ở người lớn tùy cân nặng và mức mất nước).',
          routeAndDuration: 'Đường uống.',
          contraindicationsOrNotes: 'Nếu nôn nhiều không uống được hoặc Hct tăng cao kèm dấu hiệu cảnh báo → chuyển truyền Ringer Lactat / NaCl 0.9% theo phác đồ BYT.',
        },
        {
          drugName: 'Ringer Lactat hoặc NaCl 0.9% (nếu có chỉ định truyền dịch)',
          indication: 'Chỉ định khi có Dấu hiệu cảnh báo (nôn liên tục, đau bụng nhiều, Hct tăng cao) hoặc Sốc Dengue.',
          dosage: `Theo QĐ 2760/QĐ-BYT: trường hợp cảnh báo khởi đầu 6 ml/kg/giờ (~${Math.round(weight * 6)} ml/giờ) trong 1–2 giờ, sau đó giảm dần tùy đáp ứng Hct và mạch/HA.`,
          routeAndDuration: 'Truyền tĩnh mạch, ngưng dịch truyền sớm khi hết thoát huyết tương (thường sau 24–48h) để tránh quá tải dịch.',
          contraindicationsOrNotes: 'Không truyền dịch bừa bãi ở giai đoạn sốt khi bệnh nhân vẫn uống tốt và chưa có cô đặc máu.',
        },
      ],
      nonPharmacological: [
        'Lau mát bằng nước ấm vùng nách, bẹn, trán khi sốt cao.',
        'Nghỉ ngơi tại giường, ăn thức ăn lỏng dễ tiêu; tránh thực phẩm/nước uống có màu sẫm (nâu, đỏ, đen) dễ nhầm lẫn với xuất huyết tiêu hóa.',
      ],
      monitoringAndFollowUp: [
        'Tái khám và xét nghiệm CTM (Hct, Tiểu cầu) mỗi ngày từ ngày 3 đến khi hết sốt > 48h và tiểu cầu có xu hướng hồi phục.',
        'Dặn bệnh nhân nhập viện NGAY nếu: hết sốt nhưng mệt lả, đau bụng nhiều, nôn ≥ 3 lần/giờ, chảy máu chân răng/mũi, tiểu ít, tay chân lạnh.',
      ],
      hospitalizationCriteria: [
        'Có bất kỳ Dấu hiệu cảnh báo nào (đau bụng vùng gan, nôn nhiều, lừ đừ, xuất huyết niêm mạc, gan to > 2cm, Hct tăng kèm tiểu cầu giảm nhanh).',
        'Sống một mình, nhà xa cơ sở y tế, phụ nữ mang thai, trẻ nhỏ, người cao tuổi hoặc có bệnh nền.',
      ],
    },
    patientEducation: [
      'Không tự ý mua thuốc giảm đau hạ sốt ngoài (nhất là Ibuprofen/Aspirin) hoặc truyền dịch tại nhà không có chỉ định bác sĩ.',
      'Chú ý giai đoạn ngày 4–6 khi bắt đầu hạ sốt là lúc dễ xảy ra biến chứng nặng nhất, không được chủ quan.',
    ],
    medicalDisclaimer:
      'Tài liệu tham khảo hỗ trợ quyết định lâm sàng (dữ liệu mẫu). Bác sĩ cần đánh giá lâm sàng trực tiếp, xem kết quả Hct/Tiểu cầu và tuân thủ Quyết định 2760/QĐ-BYT của Bộ Y tế.',
  };
}
