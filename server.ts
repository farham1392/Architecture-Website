import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Persistent server-side leads file confined strictly to DATA_DIR (no sample/test data seeded)
const DATA_DIR = path.resolve(__dirname, 'data');
const LEADS_FILE = path.resolve(DATA_DIR, 'leads.json');
if (!LEADS_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid leads storage path.');
}

// Strict backend-only validation rule for admin credentials: ASCII letters and digits only
const ALPHANUMERIC_RE = /^[A-Za-z0-9]+$/;
const USERNAME_MIN = 3;
const USERNAME_MAX = 32;
const PASSWORD_MIN = 4;
const PASSWORD_MAX = 64;

const SESSION_TTL_MS = 4 * 60 * 60 * 1000;
const AUTH_RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const AUTH_RATE_LIMIT_MAX_ATTEMPTS = 12;
const SUBMIT_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const SUBMIT_RATE_LIMIT_MAX_ATTEMPTS = 15;

const ALLOWED_PROJECT_TYPES = new Set(['residential', 'villa', 'commercial', 'renovation']);
const ALLOWED_SERVICE_TYPES = new Set(['architecture', 'engineering', 'turnkey', 'feasibility']);
const ALLOWED_MEETING_MODES = new Set(['in-person', 'video', 'phone']);
const ALLOWED_TIME_WINDOWS = new Set(['morning', 'afternoon']);
const ALLOWED_BUDGETS = new Set(['', 'under-5', '5-15', '15-40', 'over-40']);
const ALLOWED_LEAD_STATUSES = new Set(['new', 'in_progress', 'contacted', 'scheduled']);
const LEAD_ID_RE = /^[A-Za-z0-9_-]{4,64}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS_RE = /^[0-9۰-۹٠-٩+\-\s()]+$/;

interface ClaimedAdminRecord {
  username: string;
  saltHex: string;
  hashHex: string;
}

interface SessionRecord {
  username: string;
  expiresAt: number;
}

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

type LeadStatus = 'new' | 'in_progress' | 'contacted' | 'scheduled';
type LeadProjectType = 'residential' | 'villa' | 'commercial' | 'renovation';
type LeadServiceType = 'architecture' | 'engineering' | 'turnkey' | 'feasibility';
type LeadMeetingMode = 'in-person' | 'video' | 'phone';
type LeadTimeWindow = 'morning' | 'afternoon';

interface LeadRecord {
  id: string;
  refCode: string;
  fullName: string;
  phone: string;
  email: string;
  location: string;
  projectType: LeadProjectType;
  serviceType: LeadServiceType;
  area: string;
  budget: string;
  meetingMode: LeadMeetingMode;
  preferredTime: LeadTimeWindow;
  notes: string;
  status: LeadStatus;
  createdAt: string;
  lastContactedAt: string | null;
  adminNote: string;
}

// Ephemeral auth stores (env credentials override claimed admin)
let claimedAdmin: ClaimedAdminRecord | null = null;
const sessions = new Map<string, SessionRecord>();
const authAttempts = new Map<string, RateLimitBucket>();
const submitAttempts = new Map<string, RateLimitBucket>();

// Real leads store — starts completely empty when no file exists
let leadsStore: LeadRecord[] = loadLeadsFromDisk();

function loadLeadsFromDisk(): LeadRecord[] {
  try {
    if (!fs.existsSync(LEADS_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(LEADS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is LeadRecord =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as LeadRecord).id === 'string' &&
        typeof (item as LeadRecord).refCode === 'string' &&
        typeof (item as LeadRecord).fullName === 'string' &&
        typeof (item as LeadRecord).phone === 'string'
    );
  } catch {
    return [];
  }
}

function saveLeadsToDisk(records: LeadRecord[]): void {
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  const tmpFile = path.resolve(DATA_DIR, `leads.${crypto.randomBytes(6).toString('hex')}.tmp`);
  if (!tmpFile.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp storage path.');
  }
  fs.writeFileSync(tmpFile, JSON.stringify(records, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpFile, LEADS_FILE);
}

function normalizeDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function nextRefCode(records: LeadRecord[]): string {
  let maxSeq = 100;
  for (const r of records) {
    const match = /^SRG-1404-(\d+)$/.exec(r.refCode);
    if (match) {
      const n = Number.parseInt(match[1], 10);
      if (Number.isFinite(n) && n > maxSeq) {
        maxSeq = n;
      }
    }
  }
  return `SRG-1404-${String(maxSeq + 1).padStart(3, '0')}`;
}

function hashPassword(password: string, saltHex?: string): { saltHex: string; hashHex: string } {
  const salt = saltHex ? Buffer.from(saltHex, 'hex') : crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, 64);
  return {
    saltHex: salt.toString('hex'),
    hashHex: derived.toString('hex'),
  };
}

function verifyPasswordHash(password: string, saltHex: string, expectedHashHex: string): boolean {
  const candidate = hashPassword(password, saltHex);
  const actualBuf = Buffer.from(candidate.hashHex, 'hex');
  const expectedBuf = Buffer.from(expectedHashHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function safeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function getEnvCredentials(): { username: string; password: string } | null {
  const username = (process.env.ADMIN_USERNAME ?? '').trim();
  const password = (process.env.ADMIN_PASSWORD ?? '').trim();
  if (!username || !password) {
    return null;
  }
  return { username, password };
}

function isAdminConfigured(): boolean {
  return getEnvCredentials() !== null || claimedAdmin !== null;
}

function pruneExpiredSessions(): void {
  const now = Date.now();
  for (const [token, record] of sessions.entries()) {
    if (record.expiresAt <= now) {
      sessions.delete(token);
    }
  }
}

function getBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') {
    return null;
  }
  const match = /^Bearer\s+([A-Za-z0-9_-]{32,128})$/.exec(header.trim());
  return match ? match[1] : null;
}

function getAuthenticatedSession(req: Request): SessionRecord | null {
  pruneExpiredSessions();
  const token = getBearerToken(req);
  if (!token) return null;
  const record = sessions.get(token);
  if (!record || record.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  return record;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const session = getAuthenticatedSession(req);
  if (!session) {
    res.status(401).json({
      ok: false,
      code: 'UNAUTHORIZED',
      messageFa: 'نشست شما منقضی شده یا معتبر نیست. لطفاً دوباره وارد شوید.',
      messageEn: 'Your session is missing or expired. Please sign in again.',
    });
    return;
  }
  next();
}

function createSession(username: string): string {
  pruneExpiredSessions();
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, {
    username,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return token;
}

function checkRateLimit(
  store: Map<string, RateLimitBucket>,
  ip: string,
  windowMs: number,
  maxAttempts: number
): boolean {
  const now = Date.now();
  const existing = store.get(ip);
  if (!existing || existing.resetAt <= now) {
    store.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (existing.count >= maxAttempts) {
    return false;
  }
  existing.count += 1;
  return true;
}

function validateAlphanumericCredentials(
  rawUsername: unknown,
  rawPassword: unknown
): { ok: true; username: string; password: string } | { ok: false; code: string; messageFa: string; messageEn: string } {
  if (typeof rawUsername !== 'string' || typeof rawPassword !== 'string') {
    return {
      ok: false,
      code: 'INVALID_TYPE',
      messageFa: 'نام کاربری و رمز عبور باید به‌صورت متن ارسال شوند.',
      messageEn: 'Username and password must be text strings.',
    };
  }

  if (rawUsername.length === 0 || rawPassword.length === 0) {
    return {
      ok: false,
      code: 'EMPTY_FIELDS',
      messageFa: 'لطفاً نام کاربری و رمز عبور را وارد کنید.',
      messageEn: 'Please enter both username and password.',
    };
  }

  if (!ALPHANUMERIC_RE.test(rawUsername) || !ALPHANUMERIC_RE.test(rawPassword)) {
    return {
      ok: false,
      code: 'INVALID_CHARACTERS',
      messageFa: 'نام کاربری و رمز عبور فقط می‌توانند شامل حروف انگلیسی و اعداد باشند (بدون فاصله یا کاراکتر ویژه).',
      messageEn: 'Username and password may only contain English letters and numbers (no spaces or special characters).',
    };
  }

  if (rawUsername.length < USERNAME_MIN || rawUsername.length > USERNAME_MAX) {
    return {
      ok: false,
      code: 'INVALID_USERNAME_LENGTH',
      messageFa: `طول نام کاربری باید بین ${USERNAME_MIN} تا ${USERNAME_MAX} کاراکتر باشد.`,
      messageEn: `Username length must be between ${USERNAME_MIN} and ${USERNAME_MAX} characters.`,
    };
  }

  if (rawPassword.length < PASSWORD_MIN || rawPassword.length > PASSWORD_MAX) {
    return {
      ok: false,
      code: 'INVALID_PASSWORD_LENGTH',
      messageFa: `طول رمز عبور باید بین ${PASSWORD_MIN} تا ${PASSWORD_MAX} کاراکتر باشد.`,
      messageEn: `Password length must be between ${PASSWORD_MIN} and ${PASSWORD_MAX} characters.`,
    };
  }

  return { ok: true, username: rawUsername, password: rawPassword };
}

function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function optionalTrimmedString(value: unknown, maxLen: number): string | null {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length > maxLen) return null;
  return trimmed;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  // Handle malformed JSON payloads cleanly
  app.use((err: Error & { status?: number }, _req: Request, res: Response, next: NextFunction) => {
    if (err && err.status === 400 && 'body' in err) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_JSON',
        messageFa: 'ساختار درخواست نامعتبر است.',
        messageEn: 'Malformed request body.',
      });
      return;
    }
    next(err);
  });

  // Security headers for all API endpoints
  app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });

  // --- Public Consultation Submission Endpoint ---
  app.post('/api/consultations', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(submitAttempts, ip, SUBMIT_RATE_LIMIT_WINDOW_MS, SUBMIT_RATE_LIMIT_MAX_ATTEMPTS)) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        messageFa: 'تعداد درخواست‌ها بیش از حد مجاز است. لطفاً چند دقیقه دیگر دوباره تلاش کنید.',
        messageEn: 'Too many submissions. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const fullName = optionalTrimmedString(body.fullName, 80);
    const rawPhone = optionalTrimmedString(body.phone, 24);
    const email = optionalTrimmedString(body.email, 120);
    const location = optionalTrimmedString(body.location, 120);
    const area = optionalTrimmedString(body.area, 40);
    const notes = optionalTrimmedString(body.notes, 2000);

    const fieldErrors: { fullName?: boolean; phone?: boolean; email?: boolean } = {};

    if (!fullName || fullName.length < 2) {
      fieldErrors.fullName = true;
    }

    const normalizedPhone = rawPhone ? normalizeDigits(rawPhone).replace(/[^\d]/g, '') : '';
    if (
      !rawPhone ||
      !PHONE_CHARS_RE.test(rawPhone) ||
      normalizedPhone.length < 7 ||
      normalizedPhone.length > 15
    ) {
      fieldErrors.phone = true;
    }

    if (!email || email.length < 5 || !EMAIL_RE.test(email)) {
      fieldErrors.email = true;
    }

    if (Object.keys(fieldErrors).length > 0) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        fieldErrors,
        messageFa: 'لطفاً نام، شماره تماس معتبر و ایمیل صحیح را وارد کنید.',
        messageEn: 'Please provide a valid name, phone number, and email address.',
      });
      return;
    }

    if (location === null || area === null || notes === null) {
      res.status(400).json({
        ok: false,
        code: 'FIELD_TOO_LONG',
        messageFa: 'طول یکی از فیلدهای ارسالی بیش از حد مجاز است.',
        messageEn: 'One or more fields exceed the allowed length.',
      });
      return;
    }

    const projectType = typeof body.projectType === 'string' && ALLOWED_PROJECT_TYPES.has(body.projectType)
      ? (body.projectType as LeadProjectType)
      : 'residential';
    const serviceType = typeof body.serviceType === 'string' && ALLOWED_SERVICE_TYPES.has(body.serviceType)
      ? (body.serviceType as LeadServiceType)
      : 'architecture';
    const meetingMode = typeof body.meetingMode === 'string' && ALLOWED_MEETING_MODES.has(body.meetingMode)
      ? (body.meetingMode as LeadMeetingMode)
      : 'in-person';
    const preferredTime = typeof body.preferredTime === 'string' && ALLOWED_TIME_WINDOWS.has(body.preferredTime)
      ? (body.preferredTime as LeadTimeWindow)
      : 'morning';
    const budget = typeof body.budget === 'string' && ALLOWED_BUDGETS.has(body.budget)
      ? body.budget
      : '';

    const cleanPhone = rawPhone ? normalizeDigits(rawPhone).replace(/[^\d+]/g, '') : normalizedPhone;
    const record: LeadRecord = {
      id: `lead_${crypto.randomBytes(8).toString('hex')}`,
      refCode: nextRefCode(leadsStore),
      fullName: fullName as string,
      phone: cleanPhone,
      email: (email as string).toLowerCase(),
      location,
      projectType,
      serviceType,
      area,
      budget,
      meetingMode,
      preferredTime,
      notes,
      status: 'new',
      createdAt: new Date().toISOString(),
      lastContactedAt: null,
      adminNote: '',
    };

    try {
      const updated = [record, ...leadsStore];
      saveLeadsToDisk(updated);
      leadsStore = updated;
    } catch {
      res.status(500).json({
        ok: false,
        code: 'STORAGE_ERROR',
        messageFa: 'ذخیره درخواست با خطا مواجه شد. لطفاً دوباره تلاش کنید.',
        messageEn: 'Failed to save your inquiry. Please try again.',
      });
      return;
    }

    res.status(201).json({
      ok: true,
      refCode: record.refCode,
    });
  });

  // --- Admin Auth Endpoints ---
  app.get('/api/admin/status', (_req: Request, res: Response) => {
    res.json({
      configured: isAdminConfigured(),
      source: getEnvCredentials() ? 'env' : claimedAdmin ? 'claimed' : 'none',
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(authAttempts, ip, AUTH_RATE_LIMIT_WINDOW_MS, AUTH_RATE_LIMIT_MAX_ATTEMPTS)) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        messageFa: 'تعداد تلاش‌ها بیش از حد مجاز است. لطفاً چند دقیقه دیگر دوباره امتحان کنید.',
        messageEn: 'Too many attempts. Please wait a few minutes and try again.',
      });
      return;
    }

    if (isAdminConfigured()) {
      res.status(409).json({
        ok: false,
        code: 'ALREADY_CONFIGURED',
        messageFa: 'حساب مدیریت قبلاً تنظیم شده است. لطفاً از فرم ورود استفاده کنید.',
        messageEn: 'Admin credentials are already configured. Please sign in.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const validation = validateAlphanumericCredentials(body.username, body.password);
    if (!validation.ok) {
      res.status(400).json(validation);
      return;
    }

    const { saltHex, hashHex } = hashPassword(validation.password);
    claimedAdmin = {
      username: validation.username,
      saltHex,
      hashHex,
    };

    authAttempts.delete(ip);
    const token = createSession(validation.username);
    res.status(201).json({
      ok: true,
      token,
      username: validation.username,
      mode: 'claimed',
    });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(authAttempts, ip, AUTH_RATE_LIMIT_WINDOW_MS, AUTH_RATE_LIMIT_MAX_ATTEMPTS)) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        messageFa: 'تعداد تلاش‌های ناموفق بیش از حد مجاز است. لطفاً چند دقیقه دیگر امتحان کنید.',
        messageEn: 'Too many failed attempts. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const validation = validateAlphanumericCredentials(body.username, body.password);
    if (!validation.ok) {
      res.status(400).json(validation);
      return;
    }

    const envCreds = getEnvCredentials();
    let matched = false;
    let verifiedUsername = validation.username;

    if (envCreds) {
      const userMatch = safeStringEqual(validation.username, envCreds.username);
      const passMatch = safeStringEqual(validation.password, envCreds.password);
      matched = userMatch && passMatch;
      verifiedUsername = envCreds.username;
    } else if (claimedAdmin) {
      const userMatch = safeStringEqual(validation.username, claimedAdmin.username);
      const passMatch = verifyPasswordHash(validation.password, claimedAdmin.saltHex, claimedAdmin.hashHex);
      matched = userMatch && passMatch;
      verifiedUsername = claimedAdmin.username;
    } else {
      res.status(409).json({
        ok: false,
        code: 'NOT_CONFIGURED',
        messageFa: 'هنوز اطلاعات ورود مدیریت تعریف نشده است. لطفاً ابتدا حساب مدیر را ثبت کنید.',
        messageEn: 'Admin credentials are not configured yet. Please complete initial setup first.',
      });
      return;
    }

    if (!matched) {
      res.status(401).json({
        ok: false,
        code: 'INVALID_CREDENTIALS',
        messageFa: 'نام کاربری یا رمز عبور نادرست است.',
        messageEn: 'Invalid username or password.',
      });
      return;
    }

    authAttempts.delete(ip);
    const token = createSession(verifiedUsername);
    res.json({
      ok: true,
      token,
      username: verifiedUsername,
    });
  });

  app.get('/api/admin/session', (req: Request, res: Response) => {
    const record = getAuthenticatedSession(req);
    if (!record) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({
      authenticated: true,
      username: record.username,
    });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = getBearerToken(req);
    if (token) {
      sessions.delete(token);
    }
    res.json({ ok: true });
  });

  // --- Protected Admin Leads Endpoints ---
  app.get('/api/admin/leads', requireAdmin, (_req: Request, res: Response) => {
    const sorted = [...leadsStore].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    res.json({
      ok: true,
      leads: sorted,
    });
  });

  app.patch('/api/admin/leads/:id', requireAdmin, (req: Request, res: Response) => {
    const leadId = String(req.params.id ?? '');
    if (!LEAD_ID_RE.test(leadId)) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_ID',
        messageFa: 'شناسه درخواست نامعتبر است.',
        messageEn: 'Invalid lead identifier.',
      });
      return;
    }

    const idx = leadsStore.findIndex((item) => item.id === leadId);
    if (idx === -1) {
      res.status(404).json({
        ok: false,
        code: 'NOT_FOUND',
        messageFa: 'درخواست مورد نظر یافت نشد.',
        messageEn: 'Lead not found.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const current = leadsStore[idx];
    let nextStatus = current.status;
    let nextLastContactedAt = current.lastContactedAt;
    let nextAdminNote = current.adminNote;

    if (body.status !== undefined) {
      if (typeof body.status !== 'string' || !ALLOWED_LEAD_STATUSES.has(body.status)) {
        res.status(400).json({
          ok: false,
          code: 'INVALID_STATUS',
          messageFa: 'وضعیت انتخاب‌شده معتبر نیست.',
          messageEn: 'Invalid lead status.',
        });
        return;
      }
      nextStatus = body.status as LeadStatus;
      if (nextStatus === 'new') {
        nextLastContactedAt = null;
      } else if (nextStatus !== current.status || !nextLastContactedAt) {
        nextLastContactedAt = new Date().toISOString();
      }
    }

    if (body.adminNote !== undefined) {
      const cleanedNote = optionalTrimmedString(body.adminNote, 2000);
      if (cleanedNote === null) {
        res.status(400).json({
          ok: false,
          code: 'INVALID_NOTE',
          messageFa: 'یادداشت باید متنی و حداکثر ۲۰۰۰ کاراکتر باشد.',
          messageEn: 'Note must be text up to 2000 characters.',
        });
        return;
      }
      nextAdminNote = cleanedNote;
    }

    const updatedRecord: LeadRecord = {
      ...current,
      status: nextStatus,
      lastContactedAt: nextLastContactedAt,
      adminNote: nextAdminNote,
    };

    try {
      const updated = leadsStore.map((item, i) => (i === idx ? updatedRecord : item));
      saveLeadsToDisk(updated);
      leadsStore = updated;
    } catch {
      res.status(500).json({
        ok: false,
        code: 'STORAGE_ERROR',
        messageFa: 'به‌روزرسانی اطلاعات انجام نشد.',
        messageEn: 'Failed to update lead.',
      });
      return;
    }

    res.json({
      ok: true,
      lead: updatedRecord,
    });
  });

  app.delete('/api/admin/leads/:id', requireAdmin, (req: Request, res: Response) => {
    const leadId = String(req.params.id ?? '');
    if (!LEAD_ID_RE.test(leadId)) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_ID',
        messageFa: 'شناسه درخواست نامعتبر است.',
        messageEn: 'Invalid lead identifier.',
      });
      return;
    }

    const exists = leadsStore.some((item) => item.id === leadId);
    if (!exists) {
      res.status(404).json({
        ok: false,
        code: 'NOT_FOUND',
        messageFa: 'درخواست مورد نظر یافت نشد.',
        messageEn: 'Lead not found.',
      });
      return;
    }

    try {
      const updated = leadsStore.filter((item) => item.id !== leadId);
      saveLeadsToDisk(updated);
      leadsStore = updated;
    } catch {
      res.status(500).json({
        ok: false,
        code: 'STORAGE_ERROR',
        messageFa: 'حذف درخواست با خطا مواجه شد.',
        messageEn: 'Failed to delete lead.',
      });
      return;
    }

    res.json({
      ok: true,
      deletedId: leadId,
    });
  });

  // JSON 404 for unknown API endpoints
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({
      ok: false,
      code: 'NOT_FOUND',
      messageFa: 'مسیر درخواستی یافت نشد.',
      messageEn: 'API endpoint not found.',
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // Vite 8 injects @vite/client even when hmr/ws are disabled; skip WS connect in preview
    app.get('/@vite/client', async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) {
          next();
          return;
        }
        const patched = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR WebSocket disabled in preview */'
        );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(patched);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sareng server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
