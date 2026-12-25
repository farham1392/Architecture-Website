import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Eye,
  EyeOff,
  Inbox,
  LogOut,
  Moon,
  PhoneCall,
  RefreshCw,
  Search,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { STUDIO_UI, type Lang, type Route } from '../data/sarengData';
import type { ThemeMode } from '../App';
import {
  LEAD_STATUS_META,
  LEAD_STATUS_ORDER,
  PROJECT_TYPE_LABELS,
  SERVICE_TYPE_LABELS,
  formatLeadDate,
  formatPhoneDisplay,
  type LeadProjectType,
  type LeadRecord,
  type LeadStatus,
} from '../data/leadLabels';
import { LeadDetailModal } from '../components/LeadDetailModal';
import { ARCH_EASE } from '../components/MotionPrimitives';

interface AdminPageProps {
  lang: Lang;
  theme: ThemeMode;
  onNavigate: (route: Route) => void;
  onToggleLang: () => void;
  onToggleTheme: () => void;
}

type StatusFilter = 'all' | LeadStatus;

interface AuthApiError {
  ok?: boolean;
  code?: string;
  messageFa?: string;
  messageEn?: string;
}

export function AdminPage({
  lang,
  theme,
  onNavigate,
  onToggleLang,
  onToggleTheme,
}: AdminPageProps) {
  // Session token is kept strictly in React memory (never persisted in localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUsername, setAuthUsername] = useState<string | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [isConfigured, setIsConfigured] = useState(true);
  const [configSource, setConfigSource] = useState<'env' | 'claimed' | 'none'>('env');

  // Login / setup form state (raw values sent directly to backend for validation)
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Real leads fetched from authenticated backend API
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadsError, setLeadsError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [projectFilter, setProjectFilter] = useState<'all' | LeadProjectType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const BackIcon = lang === 'fa' ? ArrowRight : ArrowLeft;
  const themeLabel =
    theme === 'dark'
      ? lang === 'fa'
        ? 'تغییر به حالت روشن'
        : 'Switch to light mode'
      : lang === 'fa'
      ? 'تغییر به حالت تیره'
      : 'Switch to dark mode';

  useEffect(() => {
    let active = true;
    const loadStatus = async () => {
      try {
        const res = await fetch('/api/admin/status', {
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) throw new Error('status_failed');
        const data = (await res.json()) as {
          configured: boolean;
          source: 'env' | 'claimed' | 'none';
        };
        if (active) {
          setIsConfigured(data.configured);
          setConfigSource(data.source);
        }
      } catch {
        if (active) {
          setAuthError(
            lang === 'fa'
              ? 'ارتباط با سرور احراز هویت برقرار نشد.'
              : 'Unable to reach the authentication server.'
          );
        }
      } finally {
        if (active) setStatusLoading(false);
      }
    };
    void loadStatus();
    return () => {
      active = false;
    };
  }, [lang]);

  const fetchLeads = useCallback(
    async (token: string) => {
      setLeadsLoading(true);
      setLeadsError(null);
      try {
        const res = await fetch('/api/admin/leads', {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        });
        if (res.status === 401) {
          setAuthToken(null);
          setAuthUsername(null);
          setLeads([]);
          setAuthError(
            lang === 'fa'
              ? 'نشست شما منقضی شده است. لطفاً دوباره وارد شوید.'
              : 'Your session has expired. Please sign in again.'
          );
          return;
        }
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          leads?: LeadRecord[];
          messageFa?: string;
          messageEn?: string;
        };
        if (!res.ok || !Array.isArray(data.leads)) {
          setLeadsError(
            lang === 'fa'
              ? data.messageFa || 'دریافت فهرست درخواست‌ها انجام نشد.'
              : data.messageEn || 'Failed to load inquiries.'
          );
          return;
        }
        setLeads(data.leads);
      } catch {
        setLeadsError(
          lang === 'fa'
            ? 'خطا در برقراری ارتباط با سرور.'
            : 'Network error while loading inquiries.'
        );
      } finally {
        setLeadsLoading(false);
      }
    },
    [lang]
  );

  // Load real leads immediately when authenticated
  useEffect(() => {
    if (!authToken) {
      setLeads([]);
      return;
    }
    void fetchLeads(authToken);
  }, [authToken, fetchLeads]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);

    const endpoint = isConfigured ? '/api/admin/login' : '/api/admin/setup';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        // Raw input forwarded directly to backend for strict validation
        body: JSON.stringify({
          username: usernameInput,
          password: passwordInput,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as AuthApiError & {
        token?: string;
        username?: string;
      };

      if (!res.ok || !data.token) {
        if (data.code === 'ALREADY_CONFIGURED') {
          setIsConfigured(true);
        } else if (data.code === 'NOT_CONFIGURED') {
          setIsConfigured(false);
        }
        setAuthError(
          lang === 'fa'
            ? data.messageFa || 'ورود ناموفق بود. لطفاً دوباره امتحان کنید.'
            : data.messageEn || 'Authentication failed. Please try again.'
        );
        return;
      }

      setAuthToken(data.token);
      setAuthUsername(data.username || usernameInput);
      setIsConfigured(true);
      setPasswordInput('');
      setAuthError(null);
    } catch {
      setAuthError(
        lang === 'fa'
          ? 'خطا در برقراری ارتباط با سرور.'
          : 'Network error while contacting the server.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    const tokenToRevoke = authToken;
    setAuthToken(null);
    setAuthUsername(null);
    setLeads([]);
    setSelectedLeadId(null);
    setUsernameInput('');
    setPasswordInput('');
    setAuthError(null);
    if (tokenToRevoke) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${tokenToRevoke}` },
        });
      } catch {
        // ignore network error on logout
      }
    }
  };

  const handleUpdateLeadStatus = async (leadId: string, nextStatus: LeadStatus) => {
    if (!authToken) return;
    setLeadsError(null);
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.status === 401) {
        setAuthToken(null);
        setAuthUsername(null);
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        lead?: LeadRecord;
        messageFa?: string;
        messageEn?: string;
      };
      if (!res.ok || !data.lead) {
        setLeadsError(
          lang === 'fa'
            ? data.messageFa || 'به‌روزرسانی وضعیت انجام نشد.'
            : data.messageEn || 'Failed to update status.'
        );
        return;
      }
      setLeads((prev) => prev.map((lead) => (lead.id === leadId ? data.lead! : lead)));
    } catch {
      setLeadsError(
        lang === 'fa' ? 'خطا در ذخیره وضعیت در سرور.' : 'Network error updating status.'
      );
    }
  };

  const handleUpdateLeadNote = async (leadId: string, note: string): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ adminNote: note }),
      });
      if (res.status === 401) {
        setAuthToken(null);
        setAuthUsername(null);
        return false;
      }
      const data = (await res.json().catch(() => ({}))) as { lead?: LeadRecord };
      if (!res.ok || !data.lead) return false;
      setLeads((prev) => prev.map((lead) => (lead.id === leadId ? data.lead! : lead)));
      return true;
    } catch {
      return false;
    }
  };

  const handleDeleteLead = async (leadId: string): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${authToken}`,
          Accept: 'application/json',
        },
      });
      if (res.status === 401) {
        setAuthToken(null);
        setAuthUsername(null);
        return false;
      }
      if (!res.ok) return false;
      setLeads((prev) => prev.filter((lead) => lead.id !== leadId));
      return true;
    } catch {
      return false;
    }
  };

  const handleCopyPhone = async (leadId: string, phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedId(leadId);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const counts = useMemo(() => {
    const map: Record<StatusFilter, number> = {
      all: leads.length,
      new: 0,
      in_progress: 0,
      contacted: 0,
      scheduled: 0,
    };
    for (const lead of leads) {
      map[lead.status] += 1;
    }
    return map;
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== 'all' && lead.status !== statusFilter) return false;
      if (projectFilter !== 'all' && lead.projectType !== projectFilter) return false;
      if (!q) return true;
      return (
        lead.fullName.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.refCode.toLowerCase().includes(q) ||
        lead.location.toLowerCase().includes(q)
      );
    });
  }, [leads, statusFilter, projectFilter, searchQuery]);

  const selectedLead = useMemo(
    () => leads.find((item) => item.id === selectedLeadId) ?? null,
    [leads, selectedLeadId]
  );

  const statusTabs: { id: StatusFilter; label: string }[] = [
    { id: 'all', label: lang === 'fa' ? 'همه' : 'All' },
    ...LEAD_STATUS_ORDER.map((id) => ({ id, label: LEAD_STATUS_META[id].label[lang] })),
  ];

  const isAuthenticated = Boolean(authToken);

  return (
    <div className="min-h-screen flex flex-col bg-light-canvas text-light-on-surface transition-colors duration-300">
      {/* Slim Gold Top Datum + Dedicated Admin Header */}
      <div className="sticky top-0 z-40 border-b border-light-border bg-light-canvas/85 backdrop-blur-md">
        <div className="w-full h-0.5 gold-datum-bar" />
        <header className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl h-20 flex items-center justify-between gap-md">
          <div className="flex items-center gap-md min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`text-headline-md text-bronze whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity ${
                lang === 'en' ? 'font-display font-semibold text-[30px]' : 'font-headline'
              }`}
            >
              {STUDIO_UI.brand[lang]}
            </button>
            <span className="h-5 w-px bg-light-border hidden sm:inline-block" aria-hidden="true" />
            <span className="hidden sm:inline-block font-label text-label-lg text-light-on-surface whitespace-nowrap truncate">
              {lang === 'fa' ? 'پنل مدیریت' : 'Admin Panel'}
            </span>
          </div>

          <div className="flex items-center gap-xs sm:gap-sm shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hidden md:inline-flex items-center gap-xs font-label text-label-sm text-light-muted hover:text-bronze transition-colors whitespace-nowrap px-sm py-2 rounded-md"
            >
              <BackIcon className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'fa' ? 'بازگشت به سایت' : 'Back to Site'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={themeLabel}
              title={themeLabel}
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-light-border text-light-muted hover:text-bronze hover:border-bronze/60 transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              aria-label={lang === 'fa' ? 'تغییر زبان به انگلیسی' : 'Switch language to Persian'}
              className="font-label text-label-sm text-light-muted hover:text-bronze transition-colors whitespace-nowrap px-xs py-1 rounded-sm"
            >
              {STUDIO_UI.nav.langToggle[lang]}
            </button>

            {isAuthenticated && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleLogout}
                className="inline-flex items-center gap-xs border border-light-border hover:border-bronze hover:text-bronze transition-colors px-sm py-2 rounded-md font-label text-label-sm whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">{lang === 'fa' ? 'خروج' : 'Sign Out'}</span>
              </motion.button>
            )}
          </div>
        </header>
      </div>

      {/* Body */}
      <main className="flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          {!isAuthenticated ? (
            <motion.section
              key="admin-login"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.36, ease: ARCH_EASE }}
              className="flex-1 ambient-gold-hero flex items-center justify-center px-md py-2xl"
            >
              <div className="w-full max-w-[28rem] bg-light-surface border border-light-border rounded-lg p-lg sm:p-xl shadow-xl dark:shadow-[0_28px_70px_-28px_rgba(0,0,0,0.85)] flex flex-col gap-lg">
                <div className="flex flex-col gap-xs">
                  <div className="inline-flex items-center gap-xs text-bronze font-label text-label-sm">
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {isConfigured
                        ? lang === 'fa'
                          ? 'ورود امن مدیر سیستم'
                          : 'Secure Admin Sign In'
                        : lang === 'fa'
                        ? 'راه‌اندازی اولیه حساب مدیر'
                        : 'Initial Admin Setup'}
                    </span>
                  </div>
                  <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
                    {isConfigured
                      ? lang === 'fa'
                        ? 'داشبورد مدیریت سارنگ'
                        : 'Sareng Admin Console'
                      : lang === 'fa'
                      ? 'تنظیم نام کاربری و رمز عبور'
                      : 'Create Admin Credentials'}
                  </h1>
                  <p className="font-body text-label-sm text-light-muted text-pretty">
                    {isConfigured
                      ? lang === 'fa'
                        ? 'اعتبارسنجی ورودی‌ها به‌صورت کامل در سمت سرور انجام می‌شود و تنها حروف انگلیسی و اعداد مجاز است.'
                        : 'All input validation runs strictly on the server. Only English letters and digits are accepted.'
                      : lang === 'fa'
                      ? 'هنوز رمز مدیریت در متغیرهای محیطی تنظیم نشده است. یک‌بار نام کاربری و رمز عبور دلخواه را ثبت کنید تا فوراً وارد پنل شوید.'
                      : 'No admin environment credentials are configured yet. Register your username and password once to lock setup and sign in.'}
                  </p>
                </div>

                {statusLoading ? (
                  <div className="py-xl text-center font-body text-label-sm text-light-muted">
                    {lang === 'fa' ? 'در حال بررسی وضعیت سرور...' : 'Checking authentication status...'}
                  </div>
                ) : (
                  <form
                    onSubmit={handleAuthSubmit}
                    noValidate
                    autoComplete="off"
                    className="flex flex-col gap-md"
                  >
                    <div className="flex flex-col gap-xs">
                      <label htmlFor="admin-username" className="font-label text-label-sm text-light-on-surface">
                        {lang === 'fa' ? 'نام کاربری' : 'Username'}
                      </label>
                      <input
                        id="admin-username"
                        name="username"
                        type="text"
                        dir="ltr"
                        value={usernameInput}
                        onChange={(e) => {
                          setUsernameInput(e.target.value);
                          if (authError) setAuthError(null);
                        }}
                        placeholder={lang === 'fa' ? 'فقط حروف انگلیسی و عدد' : 'Letters and numbers only'}
                        className="w-full bg-light-canvas border border-light-border focus:border-bronze focus:outline-none focus:ring-1 focus:ring-bronze rounded-md px-sm py-3 font-body text-body-md text-light-on-surface placeholder:text-light-muted/65 transition-colors text-left"
                      />
                    </div>

                    <div className="flex flex-col gap-xs">
                      <label htmlFor="admin-password" className="font-label text-label-sm text-light-on-surface">
                        {lang === 'fa' ? 'رمز عبور' : 'Password'}
                      </label>
                      <div className="relative">
                        <input
                          id="admin-password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          dir="ltr"
                          value={passwordInput}
                          onChange={(e) => {
                            setPasswordInput(e.target.value);
                            if (authError) setAuthError(null);
                          }}
                          placeholder={lang === 'fa' ? 'فقط حروف انگلیسی و عدد' : 'Letters and numbers only'}
                          className="w-full bg-light-canvas border border-light-border focus:border-bronze focus:outline-none focus:ring-1 focus:ring-bronze rounded-md px-sm pe-11 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-muted/65 transition-colors text-left"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={
                            showPassword
                              ? lang === 'fa'
                                ? 'مخفی کردن رمز عبور'
                                : 'Hide password'
                              : lang === 'fa'
                              ? 'نمایش رمز عبور'
                              : 'Show password'
                          }
                          className="absolute inset-y-0 end-0 px-3 flex items-center text-light-muted hover:text-bronze transition-colors"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {authError && (
                        <motion.div
                          key="auth-error"
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.2 }}
                          role="alert"
                          className="flex items-start gap-xs bg-error/10 border border-error/35 rounded-md px-sm py-2.5 text-error font-body text-label-sm"
                        >
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{authError}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <motion.button
                      type="submit"
                      disabled={submitting}
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      className="mt-xs w-full inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-bronze-hover disabled:opacity-60 transition-all duration-200 px-lg py-3 rounded-md font-label text-label-lg shadow-sm dark:shadow-[0_12px_28px_-10px_rgba(200,162,82,0.38)]"
                    >
                      {submitting
                        ? lang === 'fa'
                          ? 'در حال بررسی در سرور...'
                          : 'Verifying on server...'
                        : isConfigured
                        ? lang === 'fa'
                          ? 'ورود به داشبورد'
                          : 'Sign In'
                        : lang === 'fa'
                        ? 'ثبت حساب و ورود'
                        : 'Save & Enter Dashboard'}
                    </motion.button>

                    <div className="pt-sm border-t border-light-border flex items-center justify-between gap-sm">
                      <button
                        type="button"
                        onClick={() => onNavigate('home')}
                        className="font-label text-label-sm text-light-muted hover:text-bronze transition-colors"
                      >
                        {lang === 'fa' ? 'بازگشت به صفحه اصلی' : 'Return to homepage'}
                      </button>
                      <span className="font-label text-label-sm text-light-muted">
                        {lang === 'fa' ? 'فقط A-Z و 0-9' : 'A-Z & 0-9 only'}
                      </span>
                    </div>
                  </form>
                )}
              </div>
            </motion.section>
          ) : (
            <motion.section
              key="admin-dashboard"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.36, ease: ARCH_EASE }}
              className="flex-1 ambient-gold-hero py-xl lg:py-2xl"
            >
              <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-xl">
                {/* Dashboard Heading */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-md">
                  <div className="flex flex-col gap-xs">
                    <span className="font-label text-label-sm text-bronze">
                      {lang === 'fa'
                        ? `خوش آمدید، ${authUsername ?? 'مدیر'}`
                        : `Signed in as ${authUsername ?? 'admin'}`}
                    </span>
                    <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                      {lang === 'fa'
                        ? 'مدیریت لیدها و درخواست‌های مشاوره'
                        : 'Consultation Leads & Outreach'}
                    </h1>
                  </div>

                  <div className="flex items-center gap-sm">
                    <button
                      type="button"
                      disabled={leadsLoading}
                      onClick={() => authToken && void fetchLeads(authToken)}
                      className="inline-flex items-center gap-xs border border-light-border hover:border-bronze hover:text-bronze disabled:opacity-60 transition-colors px-md py-2 rounded-md font-label text-label-sm whitespace-nowrap"
                    >
                      <RefreshCw
                        className={`w-4 h-4 ${leadsLoading ? 'animate-spin' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{lang === 'fa' ? 'بروزرسانی لیست' : 'Refresh'}</span>
                    </button>
                  </div>
                </div>

                {leadsError && (
                  <div
                    role="alert"
                    className="flex items-center gap-xs bg-error/10 border border-error/35 rounded-md px-sm py-2.5 text-error font-body text-label-sm"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{leadsError}</span>
                  </div>
                )}

                {/* Single-row KPI Summary */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-md">
                  <div className="bg-light-surface border border-light-border rounded-lg p-md flex flex-col gap-xs">
                    <span className="font-label text-label-sm text-light-muted">
                      {lang === 'fa' ? 'کل درخواست‌ها' : 'Total Leads'}
                    </span>
                    <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                      {counts.all}
                    </span>
                  </div>

                  <div className="bg-light-surface border border-bronze/50 rounded-lg p-md flex flex-col gap-xs">
                    <span className="font-label text-label-sm text-bronze">
                      {lang === 'fa' ? 'شماره‌های جدید (بی‌پاسخ)' : 'New (Uncontacted)'}
                    </span>
                    <span className="font-headline text-headline-lg text-bronze tabular-nums">
                      {counts.new}
                    </span>
                  </div>

                  <div className="bg-light-surface border border-light-border rounded-lg p-md flex flex-col gap-xs">
                    <span className="font-label text-label-sm text-light-muted">
                      {lang === 'fa' ? 'در حال پیگیری' : 'In Follow-Up'}
                    </span>
                    <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                      {counts.in_progress}
                    </span>
                  </div>

                  <div className="bg-light-surface border border-light-border rounded-lg p-md flex flex-col gap-xs">
                    <span className="font-label text-label-sm text-light-muted">
                      {lang === 'fa' ? 'تماس‌گرفته‌شده و جلسه‌دار' : 'Contacted & Scheduled'}
                    </span>
                    <span className="font-headline text-headline-lg text-success tabular-nums">
                      {counts.contacted + counts.scheduled}
                    </span>
                  </div>
                </div>

                {/* Category Tabs + Search / Project Filter */}
                <div className="flex flex-col gap-md">
                  <div
                    className="flex flex-wrap gap-xs border-b border-light-border pb-md"
                    role="tablist"
                    aria-label={lang === 'fa' ? 'دسته‌بندی وضعیت تماس' : 'Lead status categories'}
                  >
                    {statusTabs.map((tab) => {
                      const active = statusFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setStatusFilter(tab.id)}
                          className={`relative px-md py-2 rounded-md border font-label text-label-sm whitespace-nowrap transition-colors flex items-center gap-xs ${
                            active
                              ? 'text-light-on-primary border-bronze'
                              : 'bg-light-canvas text-light-on-surface border-light-border hover:border-bronze/70 hover:text-bronze'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="adminStatusTab"
                              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                              className="absolute inset-0 bg-bronze rounded-[5px]"
                            />
                          )}
                          <span className="relative z-10">{tab.label}</span>
                          <span
                            className={`relative z-10 tabular-nums ${
                              active ? 'text-light-on-primary/85' : 'text-light-muted'
                            }`}
                          >
                            ({counts[tab.id]})
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-sm items-stretch sm:items-center justify-between">
                    <div className="relative flex-1 max-w-[28rem]">
                      <Search
                        className="w-4 h-4 text-light-muted absolute inset-y-0 start-3 my-auto pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={
                          lang === 'fa'
                            ? 'جستجو با نام، شماره تماس، ایمیل یا کد...'
                            : 'Search name, phone, email, or code...'
                        }
                        className="w-full bg-light-surface border border-light-border focus:border-bronze focus:outline-none focus:ring-1 focus:ring-bronze rounded-md ps-9 pe-sm py-2.5 font-body text-label-sm text-light-on-surface placeholder:text-light-muted/70 transition-colors"
                      />
                    </div>

                    <select
                      aria-label={lang === 'fa' ? 'فیلتر نوع پروژه' : 'Filter by project type'}
                      value={projectFilter}
                      onChange={(e) => setProjectFilter(e.target.value as 'all' | LeadProjectType)}
                      className="bg-light-surface border border-light-border focus:border-bronze focus:outline-none focus:ring-1 focus:ring-bronze rounded-md px-sm py-2.5 font-body text-label-sm text-light-on-surface transition-colors dark:[color-scheme:dark]"
                    >
                      <option value="all" className="bg-light-surface text-light-on-surface">
                        {lang === 'fa' ? 'همه کاربری‌ها' : 'All Project Types'}
                      </option>
                      {(['residential', 'villa', 'commercial', 'renovation'] as LeadProjectType[]).map(
                        (typeKey) => (
                          <option
                            key={typeKey}
                            value={typeKey}
                            className="bg-light-surface text-light-on-surface"
                          >
                            {PROJECT_TYPE_LABELS[typeKey][lang]}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>

                {/* Loading / Empty States or Real Leads List */}
                {leadsLoading && leads.length === 0 ? (
                  <div className="bg-light-surface border border-light-border rounded-lg py-2xl px-md text-center font-body text-body-md text-light-muted">
                    {lang === 'fa' ? 'در حال دریافت درخواست‌ها از سرور...' : 'Loading inquiries from server...'}
                  </div>
                ) : leads.length === 0 ? (
                  <div className="bg-light-surface border border-light-border rounded-lg py-2xl px-md flex flex-col items-center justify-center gap-sm text-center">
                    <Inbox className="w-8 h-8 text-bronze" aria-hidden="true" />
                    <h2 className="font-headline text-title-md text-light-on-surface">
                      {lang === 'fa'
                        ? 'هنوز درخواست مشاوره‌ای ثبت نشده است'
                        : 'No consultation inquiries yet'}
                    </h2>
                    <p className="font-body text-label-sm text-light-muted max-w-[28rem] text-pretty">
                      {lang === 'fa'
                        ? 'به محض اینکه کاربری فرم درخواست مشاوره را تکمیل و ارسال کند، شماره و جزئیات آن به‌صورت خودکار اینجا نمایش داده می‌شود.'
                        : 'As soon as a visitor submits the consultation form, their phone number and project details will appear here automatically.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('consultation')}
                      className="mt-xs inline-flex items-center justify-center border border-bronze/60 text-bronze hover:bg-bronze hover:text-light-on-primary transition-colors px-md py-2 rounded-md font-label text-label-sm"
                    >
                      {lang === 'fa' ? 'مشاهده فرم درخواست مشاوره' : 'Open Consultation Form'}
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Desktop Leads Table */}
                    <div className="hidden lg:block bg-light-surface border border-light-border rounded-lg overflow-hidden">
                      <table className="w-full text-start border-collapse">
                        <thead>
                          <tr className="border-b border-light-border bg-light-canvas/60">
                            <th className="py-sm px-md font-label text-label-sm text-light-muted font-normal text-start">
                              {lang === 'fa' ? 'کد / زمان ثبت' : 'Code / Date'}
                            </th>
                            <th className="py-sm px-md font-label text-label-sm text-light-muted font-normal text-start">
                              {lang === 'fa' ? 'نام و محدوده' : 'Client & Location'}
                            </th>
                            <th className="py-sm px-md font-label text-label-sm text-light-muted font-normal text-start">
                              {lang === 'fa' ? 'شماره تماس' : 'Phone'}
                            </th>
                            <th className="py-sm px-md font-label text-label-sm text-light-muted font-normal text-start">
                              {lang === 'fa' ? 'پروژه و خدمت' : 'Project & Service'}
                            </th>
                            <th className="py-sm px-md font-label text-label-sm text-light-muted font-normal text-start">
                              {lang === 'fa' ? 'وضعیت تماس' : 'Status'}
                            </th>
                            <th className="py-sm px-md font-label text-label-sm text-light-muted font-normal text-end">
                              {lang === 'fa' ? 'اقدام' : 'Actions'}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-light-border">
                          {filteredLeads.length === 0 ? (
                            <tr>
                              <td
                                colSpan={6}
                                className="py-2xl text-center font-body text-body-md text-light-muted"
                              >
                                {lang === 'fa'
                                  ? 'موردی با فیلترهای انتخاب‌شده پیدا نشد.'
                                  : 'No inquiries match the selected filters.'}
                              </td>
                            </tr>
                          ) : (
                            filteredLeads.map((lead) => {
                              const meta = LEAD_STATUS_META[lead.status];
                              return (
                                <tr
                                  key={lead.id}
                                  onClick={() => setSelectedLeadId(lead.id)}
                                  className="cursor-pointer hover:bg-light-canvas/65 transition-colors duration-200"
                                >
                                  <td className="py-md px-md whitespace-nowrap">
                                    <div className="flex flex-col gap-0.5">
                                      <span className="font-label text-label-sm text-bronze tabular-nums">
                                        {lead.refCode}
                                      </span>
                                      <span className="font-body text-label-sm text-light-muted tabular-nums">
                                        {formatLeadDate(lead.createdAt, lang)}
                                      </span>
                                    </div>
                                  </td>

                                  <td className="py-md px-md">
                                    <div className="flex flex-col gap-0.5">
                                      <span className="font-headline text-label-lg text-light-on-surface">
                                        {lead.fullName}
                                      </span>
                                      <span className="font-body text-label-sm text-light-muted">
                                        {lead.location || '—'}
                                      </span>
                                    </div>
                                  </td>

                                  <td
                                    className="py-md px-md whitespace-nowrap"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <div className="inline-flex items-center gap-xs">
                                      <span
                                        className="font-label text-label-lg text-light-on-surface tabular-nums"
                                        dir="ltr"
                                      >
                                        {formatPhoneDisplay(lead.phone)}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => void handleCopyPhone(lead.id, lead.phone)}
                                        aria-label={lang === 'fa' ? 'کپی شماره تماس' : 'Copy phone'}
                                        className="inline-flex items-center justify-center w-7 h-7 rounded-sm border border-light-border text-light-muted hover:text-bronze hover:border-bronze/60 transition-colors"
                                      >
                                        {copiedId === lead.id ? (
                                          <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                                        ) : (
                                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                        )}
                                      </button>
                                    </div>
                                  </td>

                                  <td className="py-md px-md whitespace-nowrap">
                                    <div className="flex flex-col gap-0.5">
                                      <span className="font-body text-label-sm text-light-on-surface">
                                        {PROJECT_TYPE_LABELS[lead.projectType][lang]} ·{' '}
                                        {SERVICE_TYPE_LABELS[lead.serviceType][lang]}
                                      </span>
                                      <span className="font-body text-label-sm text-light-muted tabular-nums">
                                        {lead.area
                                          ? `${lead.area} ${lang === 'fa' ? 'مترمربع' : 'm²'}`
                                          : '—'}
                                      </span>
                                    </div>
                                  </td>

                                  <td
                                    className="py-md px-md whitespace-nowrap"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <select
                                      aria-label={
                                        lang === 'fa'
                                          ? `وضعیت تماس ${lead.fullName}`
                                          : `Status for ${lead.fullName}`
                                      }
                                      value={lead.status}
                                      onChange={(e) =>
                                        void handleUpdateLeadStatus(
                                          lead.id,
                                          e.target.value as LeadStatus
                                        )
                                      }
                                      className={`px-sm py-1.5 rounded-md border font-label text-label-sm focus:outline-none focus:ring-1 focus:ring-bronze transition-colors dark:[color-scheme:dark] ${meta.surfaceClass} ${meta.borderClass} ${meta.textClass}`}
                                    >
                                      {LEAD_STATUS_ORDER.map((statusKey) => (
                                        <option
                                          key={statusKey}
                                          value={statusKey}
                                          className="bg-light-surface text-light-on-surface"
                                        >
                                          {LEAD_STATUS_META[statusKey].label[lang]}
                                        </option>
                                      ))}
                                    </select>
                                  </td>

                                  <td
                                    className="py-md px-md whitespace-nowrap text-end"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <div className="inline-flex items-center gap-xs">
                                      {lead.status === 'new' && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            void handleUpdateLeadStatus(lead.id, 'contacted')
                                          }
                                          title={
                                            lang === 'fa'
                                              ? 'علامت به‌عنوان تماس‌گرفته‌شده'
                                              : 'Mark as contacted'
                                          }
                                          className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-bronze/50 text-bronze hover:bg-bronze hover:text-light-on-primary transition-colors"
                                        >
                                          <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => setSelectedLeadId(lead.id)}
                                        className="px-sm py-1.5 rounded-md border border-light-border text-light-on-surface hover:border-bronze hover:text-bronze font-label text-label-sm transition-colors"
                                      >
                                        {lang === 'fa' ? 'جزئیات' : 'Details'}
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile & Tablet Stacked Cards */}
                    <div className="flex flex-col gap-sm lg:hidden">
                      {filteredLeads.length === 0 ? (
                        <div className="bg-light-surface border border-light-border rounded-lg py-xl px-md text-center font-body text-body-md text-light-muted">
                          {lang === 'fa'
                            ? 'موردی با فیلترهای انتخاب‌شده پیدا نشد.'
                            : 'No inquiries match the selected filters.'}
                        </div>
                      ) : (
                        filteredLeads.map((lead) => {
                          const meta = LEAD_STATUS_META[lead.status];
                          return (
                            <div
                              key={lead.id}
                              onClick={() => setSelectedLeadId(lead.id)}
                              className="bg-light-surface border border-light-border hover:border-bronze/50 rounded-lg p-md flex flex-col gap-sm transition-colors cursor-pointer"
                            >
                              <div className="flex items-start justify-between gap-sm">
                                <div className="flex flex-col gap-0.5">
                                  <span className="font-label text-label-sm text-bronze tabular-nums">
                                    {lead.refCode} · {formatLeadDate(lead.createdAt, lang)}
                                  </span>
                                  <h2 className="font-headline text-title-md text-light-on-surface">
                                    {lead.fullName}
                                  </h2>
                                  {lead.location && (
                                    <span className="font-body text-label-sm text-light-muted">
                                      {lead.location}
                                    </span>
                                  )}
                                </div>
                                <span
                                  className={`font-label text-label-sm px-sm py-1 rounded-md border shrink-0 ${meta.surfaceClass} ${meta.borderClass} ${meta.textClass}`}
                                >
                                  {meta.label[lang]}
                                </span>
                              </div>

                              <p className="font-body text-label-sm text-light-muted">
                                {PROJECT_TYPE_LABELS[lead.projectType][lang]} ·{' '}
                                {SERVICE_TYPE_LABELS[lead.serviceType][lang]}
                                {lead.area
                                  ? ` · ${lead.area} ${lang === 'fa' ? 'مترمربع' : 'm²'}`
                                  : ''}
                              </p>

                              <div
                                className="flex flex-wrap items-center justify-between gap-sm pt-xs border-t border-light-border"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="inline-flex items-center gap-xs">
                                  <span
                                    className="font-label text-label-lg text-light-on-surface tabular-nums"
                                    dir="ltr"
                                  >
                                    {formatPhoneDisplay(lead.phone)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => void handleCopyPhone(lead.id, lead.phone)}
                                    aria-label={lang === 'fa' ? 'کپی شماره تماس' : 'Copy phone'}
                                    className="inline-flex items-center justify-center w-8 h-8 rounded-sm border border-light-border text-light-muted hover:text-bronze transition-colors"
                                  >
                                    {copiedId === lead.id ? (
                                      <Check className="w-4 h-4 text-success" aria-hidden="true" />
                                    ) : (
                                      <Copy className="w-4 h-4" aria-hidden="true" />
                                    )}
                                  </button>
                                </div>

                                <div className="flex items-center gap-xs">
                                  {lead.status === 'new' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void handleUpdateLeadStatus(lead.id, 'contacted')
                                      }
                                      className="px-sm py-1.5 rounded-md bg-bronze text-light-on-primary font-label text-label-sm whitespace-nowrap"
                                    >
                                      {lang === 'fa' ? 'تماس گرفته شد' : 'Mark Contacted'}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setSelectedLeadId(lead.id)}
                                    className="px-sm py-1.5 rounded-md border border-light-border text-light-on-surface font-label text-label-sm whitespace-nowrap"
                                  >
                                    {lang === 'fa' ? 'جزئیات' : 'Details'}
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </>
                )}

                {configSource === 'claimed' && (
                  <p className="font-body text-label-sm text-light-muted pt-xs border-t border-light-border">
                    {lang === 'fa'
                      ? 'برای پایداری دائم ورود ادمین پس از ریستارت سرور، مقادیر ADMIN_USERNAME و ADMIN_PASSWORD را در تنظیمات Secrets ثبت کنید.'
                      : 'Set ADMIN_USERNAME and ADMIN_PASSWORD in Settings → Secrets for persistent admin credentials across restarts.'}
                  </p>
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <LeadDetailModal
        lead={selectedLead}
        lang={lang}
        onClose={() => setSelectedLeadId(null)}
        onUpdateStatus={handleUpdateLeadStatus}
        onUpdateNote={handleUpdateLeadNote}
        onDelete={handleDeleteLead}
      />
    </div>
  );
}
