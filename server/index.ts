import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import os from 'node:os';
import { timingSafeEqual } from 'node:crypto';
import {
  generateDiagnosisAndProtocolWithGemini,
  generateSymptomSuggestionsWithGemini,
} from './geminiService.js';
import {
  buildDemoDiagnosisReport,
  buildDemoSymptomSuggestions,
} from './mockCases.js';
import type { ClinicalAssessmentInput, PatientContext } from './types.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';

app.use(cors());
app.use(express.json({ limit: '2mb' }));

function resolveApiConfig(req: express.Request) {
  const headerKey = req.header('x-gemini-api-key')?.trim();
  const headerModel = req.header('x-gemini-model')?.trim();
  const forceDemo = req.header('x-demo-mode') === 'true';
  const fastMode = req.header('x-fast-mode') !== 'false';
  const serverKey = process.env.GEMINI_API_KEY?.trim();

  const apiKey = headerKey || serverKey || '';
  const model = headerModel || DEFAULT_MODEL;
  return { apiKey, model, forceDemo, fastMode };
}

function formatGeminiError(error: unknown): string {
  if (error instanceof Error) {
    const msg = error.message;
    if (msg.includes('API_KEY_INVALID') || msg.includes('401') || msg.includes('API key not valid')) {
      return 'Gemini API Key không hợp lệ. Vui lòng kiểm tra lại khóa API trong phần Cấu hình.';
    }
    if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
      return 'Gemini API đã vượt hạn mức (Quota/Rate limit). Vui lòng thử lại sau ít phút hoặc đổi model.';
    }
    if (msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('high demand')) {
      return 'Máy chủ Gemini (model đang chọn) hiện đang quá tải tạm thời (lỗi 503 từ Google). Hệ thống đã thử kết nối lại nhưng chưa thành công — bạn hãy bấm thử lại sau vài giây hoặc chuyển sang model "Gemini 3.8 Flash" trong phần Cấu hình ở góc phải.';
    }
    if (msg.includes('404') || msg.includes('not found')) {
      return 'Model Gemini đã chọn không khả dụng với API key này. Hãy thử chuyển sang model khác (vd: gemini-3.8-flash hoặc gemini-flash-latest) trong Cấu hình.';
    }
    return `Lỗi kết nối Gemini AI: ${msg}`;
  }
  return 'Đã xảy ra lỗi không xác định khi gọi Gemini AI.';
}

function getRequiredAccessCode(): string {
  return process.env.APP_ACCESS_CODE?.trim() || '';
}

function isValidAccessCode(provided: string | undefined): boolean {
  const required = getRequiredAccessCode();
  if (!required) return true;
  if (!provided) return false;
  const a = Buffer.from(provided.trim(), 'utf8');
  const b = Buffer.from(required, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function requireAccessCode(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  if (isValidAccessCode(req.header('x-access-code'))) {
    next();
    return;
  }
  res.status(401).json({
    code: 'ACCESS_CODE_REQUIRED',
    error: 'Mã truy cập không đúng hoặc chưa được nhập.',
  });
}

app.get('/api/health', (_req, res) => {
  const hasServerApiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  const requiresAccessCode = Boolean(getRequiredAccessCode());
  res.json({
    ok: true,
    hasServerApiKey,
    requiresAccessCode,
    defaultModel: DEFAULT_MODEL,
  });
});

app.post('/api/verify-access', (req, res) => {
  const { code } = req.body as { code?: string };
  if (!isValidAccessCode(code)) {
    res.status(401).json({ ok: false, error: 'Mã truy cập không đúng.' });
    return;
  }
  res.json({ ok: true });
});

app.post('/api/suggest-symptoms', requireAccessCode, async (req, res) => {
  try {
    const { chiefComplaint, patient } = req.body as {
      chiefComplaint?: string;
      patient?: PatientContext;
    };

    if (!chiefComplaint || !chiefComplaint.trim()) {
      res.status(400).json({ error: 'Vui lòng nhập triệu chứng chính của bệnh nhân.' });
      return;
    }

    const safePatient: PatientContext = patient ?? {
      age: '',
      gender: 'Nam',
      weightKg: '',
      pregnant: false,
      duration: '',
      medicalHistory: '',
      allergies: '',
    };

    const { apiKey, model, forceDemo, fastMode } = resolveApiConfig(req);

    if (!apiKey || forceDemo) {
      const demo = buildDemoSymptomSuggestions(chiefComplaint.trim(), safePatient);
      res.json(demo);
      return;
    }

    const result = await generateSymptomSuggestionsWithGemini({
      apiKey,
      model,
      chiefComplaint: chiefComplaint.trim(),
      patient: safePatient,
      fastMode,
    });
    res.json(result);
  } catch (error) {
    console.error('[suggest-symptoms error]', error);
    res.status(502).json({ error: formatGeminiError(error) });
  }
});

app.post('/api/diagnose', requireAccessCode, async (req, res) => {
  try {
    const input = req.body as ClinicalAssessmentInput;
    if (!input?.chiefComplaint || !input.chiefComplaint.trim()) {
      res.status(400).json({ error: 'Thiếu thông tin triệu chứng chính để tổng hợp chẩn đoán.' });
      return;
    }

    const { apiKey, model, forceDemo, fastMode } = resolveApiConfig(req);

    if (!apiKey || forceDemo) {
      const demo = buildDemoDiagnosisReport(input);
      res.json(demo);
      return;
    }

    const result = await generateDiagnosisAndProtocolWithGemini({
      apiKey,
      model,
      input,
      fastMode,
    });
    res.json(result);
  } catch (error) {
    console.error('[diagnose error]', error);
    res.status(502).json({ error: formatGeminiError(error) });
  }
});

// Serve built frontend in production
const distDir = path.resolve(__dirname, '../dist');
if (existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

function getLanUrls(port: number): string[] {
  const interfaces = os.networkInterfaces();
  const urls: string[] = [];
  for (const list of Object.values(interfaces)) {
    if (!list) continue;
    for (const iface of list) {
      if (iface.family === 'IPv4' && !iface.internal) {
        urls.push(`http://${iface.address}:${port}`);
      }
    }
  }
  return urls;
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\nMedAssist Gemini server is running:`);
  console.log(`  - Trên máy này:      http://localhost:${PORT}`);
  for (const url of getLanUrls(PORT)) {
    console.log(`  - Thiết bị cùng WiFi: ${url}`);
  }
  console.log('');
});
