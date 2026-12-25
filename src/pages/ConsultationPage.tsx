import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Lock, Minus, Plus } from 'lucide-react';
import { FAQS, IMAGES, STUDIO_UI, type Lang } from '../data/sarengData';
import {
  ARCH_EASE,
  ArchReveal,
  CurtainFrame,
} from '../components/MotionPrimitives';

interface ConsultationPageProps {
  lang: Lang;
}

export function ConsultationPage({ lang }: ConsultationPageProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [projectType, setProjectType] = useState('residential');
  const [serviceType, setServiceType] = useState('architecture');
  const [area, setArea] = useState('');
  const [budget, setBudget] = useState('');
  const [meetingMode, setMeetingMode] = useState('in-person');
  const [preferredTime, setPreferredTime] = useState('morning');
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<{ fullName?: boolean; phone?: boolean; email?: boolean }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string>('cost');

  const projectTypes =
    lang === 'fa'
      ? [
          { id: 'residential', label: 'مسکونی' },
          { id: 'villa', label: 'ویلایی' },
          { id: 'commercial', label: 'اداری / تجاری' },
          { id: 'renovation', label: 'بازسازی و داخلی' },
        ]
      : [
          { id: 'residential', label: 'Residential' },
          { id: 'villa', label: 'Villa' },
          { id: 'commercial', label: 'Commercial' },
          { id: 'renovation', label: 'Renovation & Interior' },
        ];

  const serviceTypes =
    lang === 'fa'
      ? [
          { id: 'architecture', label: 'طراحی معماری' },
          { id: 'engineering', label: 'سازه و تأسیسات' },
          { id: 'turnkey', label: 'اجرای کلیدتحویل' },
          { id: 'feasibility', label: 'امکان‌سنجی' },
        ]
      : [
          { id: 'architecture', label: 'Architectural Design' },
          { id: 'engineering', label: 'Structure & MEP' },
          { id: 'turnkey', label: 'Turnkey Build' },
          { id: 'feasibility', label: 'Feasibility' },
        ];

  const meetingModes =
    lang === 'fa'
      ? [
          { id: 'in-person', label: 'حضوری در استودیو' },
          { id: 'video', label: 'آنلاین تصویری' },
          { id: 'phone', label: 'تماس تلفنی' },
        ]
      : [
          { id: 'in-person', label: 'In-Studio' },
          { id: 'video', label: 'Video Call' },
          { id: 'phone', label: 'Phone Call' },
        ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const nextErrors: { fullName?: boolean; phone?: boolean; email?: boolean } = {};
    if (!fullName.trim() || fullName.trim().length < 2) nextErrors.fullName = true;
    if (!phone.trim() || phone.replace(/[^\d۰-۹٠-٩]/g, '').length < 7) nextErrors.phone = true;
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) nextErrors.email = true;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/consultations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          location: location.trim(),
          projectType,
          serviceType,
          area: area.trim(),
          budget,
          meetingMode,
          preferredTime,
          notes: notes.trim(),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        refCode?: string;
        fieldErrors?: { fullName?: boolean; phone?: boolean; email?: boolean };
        messageFa?: string;
        messageEn?: string;
      };

      if (!res.ok || !data.refCode) {
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        setSubmitError(
          lang === 'fa'
            ? data.messageFa || 'ثبت درخواست انجام نشد. لطفاً دوباره تلاش کنید.'
            : data.messageEn || 'Could not submit your request. Please try again.'
        );
        return;
      }

      setSubmittedCode(data.refCode);
    } catch {
      setSubmitError(
        lang === 'fa'
          ? 'خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.'
          : 'Network error while submitting your request. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedCode(null);
    setFullName('');
    setPhone('');
    setEmail('');
    setLocation('');
    setArea('');
    setBudget('');
    setNotes('');
    setErrors({});
    setSubmitError(null);
  };

  const sessionSteps =
    lang === 'fa'
      ? [
          { num: '۰۱.', text: 'بررسی اولیه ابعاد زمین، کاربری و ضوابط شهرداری' },
          { num: '۰۲.', text: 'ارائه برآورد واقع‌بینانه از زمان‌بندی و هزینه طراحی تا اجرا' },
          { num: '۰۳.', text: 'پیشنهاد ساختار همکاری و پاسخ به سوالات فنی شما' },
        ]
      : [
          { num: '01.', text: 'Preliminary review of site dimensions, use, and zoning codes' },
          { num: '02.', text: 'Realistic schedule and budget estimate from design through build' },
          { num: '03.', text: 'Recommended collaboration model and technical Q&A' },
        ];

  return (
    <>
      {/* 1. Minimal Editorial Page Hero */}
      <section className="bg-light-canvas ambient-gold-hero pt-2xl pb-xl lg:pt-3xl lg:pb-2xl transition-colors duration-300">
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-md">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05, ease: ARCH_EASE }}
            className="font-label text-label-sm text-bronze tabular-nums"
          >
            {lang === 'fa'
              ? 'شروع همکاری · جلسه ۴۵ دقیقه‌ای رایگان'
              : 'Start a Project · Complimentary 45-Minute Session'}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.14, ease: ARCH_EASE }}
            className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance"
          >
            {lang === 'fa'
              ? 'درباره پروژه خود با ما صحبت کنید'
              : 'Tell us about your upcoming project'}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.24, ease: ARCH_EASE }}
            className="font-body text-body-lg text-light-muted max-w-prose text-pretty"
          >
            {lang === 'fa'
              ? 'مشخصات اولیه زمین یا پروژه را وارد کنید تا معماران ارشد سارنگ ظرف ۲۴ ساعت کاری برای هماهنگی جلسه حضوری یا آنلاین با شما تماس بگیرند.'
              : 'Share basic details about your site or building and our principal architects will reach out within one business day to schedule an in-studio or online consultation.'}
          </motion.p>
        </div>
      </section>

      {/* 2. Main Consultation Workspace */}
      <section
        id="consultation-form"
        className="bg-light-canvas border-t border-light-border py-xl lg:py-2xl"
      >
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-xl">
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                {submittedCode ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 18, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.45, ease: ARCH_EASE }}
                    className="bg-light-surface border border-light-border rounded-lg p-xl flex flex-col gap-md"
                  >
                    <div className="flex items-center gap-sm text-success">
                      <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
                      <h2 className="font-headline text-headline-md text-light-on-surface">
                        {lang === 'fa'
                          ? 'درخواست مشاوره شما با موفقیت ثبت شد'
                          : 'Your consultation request has been received'}
                      </h2>
                    </div>
                    <p className="font-body text-body-md text-light-muted text-pretty">
                      {lang === 'fa'
                        ? 'همکاران ما در استودیو سارنگ ظرف ۲۴ ساعت کاری جهت هماهنگی دقیق زمان جلسه با شما تماس خواهند گرفت.'
                        : 'A principal from our studio will contact you within 24 business hours to confirm the exact date and time.'}
                    </p>
                    <p className="font-label text-label-lg text-light-on-surface tabular-nums pt-sm border-t border-light-border">
                      {lang === 'fa'
                        ? `کد پیگیری اختصاصی: ${submittedCode}`
                        : `Reference code: ${submittedCode}`}
                    </p>
                    <div className="pt-sm">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={resetForm}
                        className="inline-flex items-center justify-center border border-light-border text-light-on-surface hover:border-bronze hover:text-bronze transition-colors px-md py-2.5 rounded-md font-label text-label-lg"
                      >
                        {lang === 'fa' ? 'ثبت درخواست جدید' : 'Submit Another Inquiry'}
                      </motion.button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.45, ease: ARCH_EASE }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex flex-col gap-xl"
                  >
                    {/* 01. Contact Details */}
                    <fieldset className="flex flex-col gap-lg pb-xl border-b border-light-border">
                      <legend className="font-headline text-headline-md text-light-on-surface mb-sm tabular-nums">
                        {lang === 'fa' ? '۰۱. اطلاعات تماس' : '01. Contact Details'}
                      </legend>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
                        <div className="flex flex-col gap-xs">
                          <label htmlFor="full-name" className="font-label text-label-sm text-light-on-surface">
                            {lang === 'fa' ? 'نام و نام خانوادگی *' : 'Full Name *'}
                          </label>
                          <input
                            id="full-name"
                            type="text"
                            value={fullName}
                            onChange={(e) => {
                              setFullName(e.target.value);
                              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: false }));
                            }}
                            placeholder={lang === 'fa' ? 'مثال: علی محمدی' : 'e.g. Ali Mohammadi'}
                            className="w-full bg-light-surface/60 border border-light-border focus:border-bronze focus:outline-none focus:ring-1 focus:ring-bronze rounded-md px-sm py-3 font-body text-body-md text-light-on-surface placeholder:text-light-muted/70 transition-colors"
                          />
                          {errors.fullName && (
                            <p className="flex items-center gap-xs font-label text-label-sm text-error" role="alert">
                              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>
                                {lang === 'fa'
                                  ? 'لطفاً نام و نام خانوادگی خود را وارد کنید.'
                                  : 'Please enter your full name.'}
                              </span>
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col gap-xs">
                          <label htmlFor="phone" className="font-label text-label-sm text-light-on-surface">
                            {lang === 'fa' ? 'شماره تماس *' : 'Phone Number *'}
                          </label>
                          <input
                            id="phone"
                            type="tel"
                            dir="ltr"
                            value={phone}
                            onChange={(e) => {
                              setPhone(e.target.value);
                              if (errors.phone) setErrors((prev) => ({ ...prev, phone: false }));
                            }}
                            placeholder={lang === 'fa' ? '۰۹۱۲۱۲۳۴۵۶۷' : '+98 912 123 4567'}
                            className={`w-full bg-light-surface/60 border border-light-border focus:border-bronze focus:outline-none focus:ring-1 focus:ring-bronze rounded-md px-sm py-3 font-body text-body-md text-light-on-surface tabular-nums placeholder:text-light-muted/70 transition-colors ${
                              lang === 'fa' ? 'text-right' : 'text-left'
                            }`}
                          />
                          {errors.phone && (
                            <p className="flex items-center gap-xs font-label text-label-sm text-error" role="alert">
                              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>
                                {lang === 'fa'
                                  ? 'لطفاً یک شماره تماس معتبر وارد کنید.'
                                  : 'Please enter a valid phone number.'}
                              </span>
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col gap-xs">
                          <label htmlFor="email" className="font-label text-label-sm text-light-on-surface">
                            {lang === 'fa' ? 'آدرس ایمیل *' : 'Email Address *'}
                          </label>
                          <input
                            id="email"
                            type="email"
                            dir="ltr"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              if (errors.email) setErrors((prev) => ({ ...prev, email: false }));
                            }}
                            placeholder="example@email.com"
                            className={`w-full bg-light-surface/60 border border-light-border focus:border-bronze focus:outline-none focus:ring-1 focus:ring-bronze rounded-md px-sm py-3 font-body text-body-md text-light-on-surface placeholder:text-light-muted/70 transition-colors ${
                              lang === 'fa' ? 'text-right' : 'text-left'
                            }`}
                          />
                          {errors.email && (
                            <p className="flex items-center gap-xs font-label text-label-sm text-error" role="alert">
                              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>
                                {lang === 'fa'
                                  ? 'لطفاً آدرس ایمیل معتبر وارد کنید.'
                                  : 'Please enter a valid email address.'}
                              </span>
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col gap-xs">
                          <label htmlFor="location" className="font-label text-label-sm text-light-on-surface">
                            {lang === 'fa' ? 'شهر / محدوده پروژه' : 'City / Project Neighborhood'}
                          </label>
                          <input
                            id="location"
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder={lang === 'fa' ? 'مثال: تهران، زعفرانیه' : 'e.g. Zaferanieh, Tehran'}
                            className="w-full bg-light-surface/60 border border-light-border focus:border-bronze focus:outline-none focus:ring-1 focus:ring-bronze rounded-md px-sm py-3 font-body text-body-md text-light-on-surface placeholder:text-light-muted/70 transition-colors"
                          />
                        </div>
                      </div>
                    </fieldset>

                    {/* 02. Project Specifications */}
                    <fieldset className="flex flex-col gap-lg pb-xl border-b border-light-border">
                      <legend className="font-headline text-headline-md text-light-on-surface mb-sm tabular-nums">
                        {lang === 'fa' ? '۰۲. مشخصات پروژه' : '02. Project Specifications'}
                      </legend>

                      <div className="flex flex-col gap-xs">
                        <span className="font-label text-label-sm text-light-on-surface">
                          {lang === 'fa' ? 'نوع پروژه *' : 'Project Type *'}
                        </span>
                        <div className="flex flex-wrap gap-sm" role="group" aria-label={lang === 'fa' ? 'نوع پروژه' : 'Project type'}>
                          {projectTypes.map((opt) => {
                            const selected = projectType === opt.id;
                            return (
                              <motion.button
                                key={opt.id}
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                aria-pressed={selected}
                                onClick={() => setProjectType(opt.id)}
                                className={`relative px-md py-2.5 rounded-md font-label text-label-lg border transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze ${
                                  selected
                                    ? 'text-light-on-primary border-bronze'
                                    : 'bg-light-canvas text-light-on-surface border-light-border hover:border-bronze/70 hover:text-bronze'
                                }`}
                              >
                                {selected && (
                                  <motion.span
                                    layoutId="segProjectType"
                                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                                    className="absolute inset-0 bg-bronze rounded-[5px]"
                                  />
                                )}
                                <span className="relative z-10">{opt.label}</span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-col gap-xs">
                        <span className="font-label text-label-sm text-light-on-surface">
                          {lang === 'fa' ? 'خدمت مورد نیاز' : 'Service Required'}
                        </span>
                        <div className="flex flex-wrap gap-sm" role="group" aria-label={lang === 'fa' ? 'خدمت مورد نیاز' : 'Service required'}>
                          {serviceTypes.map((opt) => {
                            const selected = serviceType === opt.id;
                            return (
                              <motion.button
                                key={opt.id}
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                aria-pressed={selected}
                                onClick={() => setServiceType(opt.id)}
                                className={`relative px-md py-2.5 rounded-md font-label text-label-lg border transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze ${
                                  selected
                                    ? 'text-light-on-primary border-light-primary'
                                    : 'bg-light-canvas text-light-on-surface border-light-border hover:border-bronze/70 hover:text-bronze'
                                }`}
                              >
                                {selected && (
                                  <motion.span
                                    layoutId="segServiceType"
                                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                                    className="absolute inset-0 bg-light-primary rounded-[5px]"
                                  />
                                )}
                                <span className="relative z-10">{opt.label}</span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
                        <div className="flex flex-col gap-xs">
                          <label htmlFor="area" className="font-label text-label-sm text-light-on-surface">
                            {lang === 'fa' ? 'متراژ تقریبی (مترمربع)' : 'Approximate Area (m²)'}
                          </label>
                          <input
                            id="area"
                            type="text"
                            value={area}
                            onChange={(e) => setArea(e.target.value)}
                            placeholder={lang === 'fa' ? 'مثال: ۴۵۰' : 'e.g. 450'}
                            className="w-full bg-light-surface/60 border border-light-border focus:border-bronze focus:outline-none focus:ring-1 focus:ring-bronze rounded-md px-sm py-3 font-body text-body-md text-light-on-surface tabular-nums placeholder:text-light-muted/70 transition-colors"
                          />
                        </div>

                        <div className="flex flex-col gap-xs">
                          <label htmlFor="budget" className="font-label text-label-sm text-light-on-surface">
                            {lang === 'fa' ? 'برآورد بودجه ساخت یا طراحی' : 'Estimated Budget Range'}
                          </label>
                          <select
                            id="budget"
                            value={budget}
                            onChange={(e) => setBudget(e.target.value)}
                            className="w-full bg-light-surface/60 border border-light-border focus:border-bronze focus:outline-none focus:ring-1 focus:ring-bronze rounded-md px-sm py-3 font-body text-body-md text-light-on-surface tabular-nums transition-colors dark:[color-scheme:dark]"
                          >
                            <option value="" className="bg-light-surface text-light-on-surface">
                              {lang === 'fa' ? 'انتخاب بازه بودجه' : 'Select budget range'}
                            </option>
                            <option value="under-5" className="bg-light-surface text-light-on-surface">
                              {lang === 'fa' ? 'زیر ۵ میلیارد تومان' : 'Under $100K'}
                            </option>
                            <option value="5-15" className="bg-light-surface text-light-on-surface">
                              {lang === 'fa' ? '۵ تا ۱۵ میلیارد تومان' : '$100K – $300K'}
                            </option>
                            <option value="15-40" className="bg-light-surface text-light-on-surface">
                              {lang === 'fa' ? '۱۵ تا ۴۰ میلیارد تومان' : '$300K – $800K'}
                            </option>
                            <option value="over-40" className="bg-light-surface text-light-on-surface">
                              {lang === 'fa' ? 'بالای ۴۰ میلیارد تومان' : 'Over $800K'}
                            </option>
                          </select>
                        </div>
                      </div>
                    </fieldset>

                    {/* 03. Schedule & Notes */}
                    <fieldset className="flex flex-col gap-lg">
                      <legend className="font-headline text-headline-md text-light-on-surface mb-sm tabular-nums">
                        {lang === 'fa' ? '۰۳. زمان و جزئیات' : '03. Schedule & Details'}
                      </legend>

                      <div className="flex flex-col gap-xs">
                        <span className="font-label text-label-sm text-light-on-surface">
                          {lang === 'fa' ? 'شیوه برگزاری جلسه' : 'Preferred Meeting Mode'}
                        </span>
                        <div className="flex flex-wrap gap-sm" role="group" aria-label={lang === 'fa' ? 'شیوه برگزاری جلسه' : 'Meeting mode'}>
                          {meetingModes.map((opt) => {
                            const selected = meetingMode === opt.id;
                            return (
                              <motion.button
                                key={opt.id}
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                aria-pressed={selected}
                                onClick={() => setMeetingMode(opt.id)}
                                className={`relative px-md py-2.5 rounded-md font-label text-label-lg border transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze ${
                                  selected
                                    ? 'text-light-on-primary border-bronze'
                                    : 'bg-light-canvas text-light-on-surface border-light-border hover:border-bronze/70 hover:text-bronze'
                                }`}
                              >
                                {selected && (
                                  <motion.span
                                    layoutId="segMeetingMode"
                                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                                    className="absolute inset-0 bg-bronze rounded-[5px]"
                                  />
                                )}
                                <span className="relative z-10">{opt.label}</span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-col gap-xs">
                        <label htmlFor="preferred-time" className="font-label text-label-sm text-light-on-surface">
                          {lang === 'fa' ? 'بازه زمانی پیشنهادی' : 'Preferred Time Window'}
                        </label>
                        <select
                          id="preferred-time"
                          value={preferredTime}
                          onChange={(e) => setPreferredTime(e.target.value)}
                          className="w-full bg-light-surface/60 border border-light-border focus:border-bronze focus:outline-none focus:ring-1 focus:ring-bronze rounded-md px-sm py-3 font-body text-body-md text-light-on-surface tabular-nums transition-colors dark:[color-scheme:dark]"
                        >
                          <option value="morning" className="bg-light-surface text-light-on-surface">
                            {lang === 'fa'
                              ? 'شنبه تا چهارشنبه · صبح ۹:۰۰ تا ۱۳:۰۰'
                              : 'Sat – Wed · Morning 09:00 – 13:00'}
                          </option>
                          <option value="afternoon" className="bg-light-surface text-light-on-surface">
                            {lang === 'fa'
                              ? 'شنبه تا چهارشنبه · عصر ۱۴:۰۰ تا ۱۸:۰۰'
                              : 'Sat – Wed · Afternoon 14:00 – 18:00'}
                          </option>
                        </select>
                      </div>

                      <div className="flex flex-col gap-xs">
                        <label htmlFor="notes" className="font-label text-label-sm text-light-on-surface">
                          {lang === 'fa' ? 'توضیحات کوتاه درباره پروژه' : 'Brief Project Overview'}
                        </label>
                        <textarea
                          id="notes"
                          rows={4}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder={
                            lang === 'fa'
                              ? 'وضعیت فعلی زمین یا ملک، زمان مدنظر برای شروع و هر نکته کلیدی دیگر...'
                              : 'Current status of your site or building, target start date, and any key priorities...'
                          }
                          className="w-full bg-light-surface/60 border border-light-border focus:border-bronze focus:outline-none focus:ring-1 focus:ring-bronze rounded-md px-sm py-3 font-body text-body-md text-light-on-surface placeholder:text-light-muted/70 transition-colors"
                        />
                      </div>
                    </fieldset>

                    {submitError && (
                      <div
                        role="alert"
                        className="flex items-start gap-xs bg-error/10 border border-error/35 rounded-md px-sm py-3 text-error font-body text-label-sm"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    {/* Submit Footer Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md pt-md border-t border-light-border">
                      <p className="flex items-center gap-xs font-body text-label-sm text-light-muted max-w-[28rem]">
                        <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          {lang === 'fa'
                            ? 'اطلاعات شما محرمانه می‌ماند و تنها برای هماهنگی جلسه مشاوره استفاده می‌شود.'
                            : 'Your details remain strictly confidential and are used solely to arrange your consultation.'}
                        </span>
                      </p>
                      <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        className="inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-bronze-hover disabled:opacity-60 transition-all duration-200 px-lg py-3.5 rounded-md whitespace-nowrap font-label text-label-lg shadow-sm dark:shadow-[0_12px_28px_-10px_rgba(200,162,82,0.38)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze focus-visible:ring-offset-2 focus-visible:ring-offset-light-canvas"
                      >
                        {isSubmitting
                          ? lang === 'fa'
                            ? 'در حال ثبت درخواست...'
                            : 'Submitting...'
                          : lang === 'fa'
                          ? 'ثبت درخواست مشاوره'
                          : 'Submit Consultation Request'}
                      </motion.button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>

            {/* Secondary Column (5 cols) */}
            <aside className="lg:col-span-5 flex flex-col gap-xl">
              <CurtainFrame
                src={IMAGES.meetingRoom}
                alt={
                  lang === 'fa'
                    ? 'اتاق جلسات استودیو سارنگ با میز بلوط، دیوار سنگ تراورتن و نمونه‌های متریال'
                    : 'Sareng consultation room with oak table, travertine wall, and architectural material boards'
                }
                containerClassName="rounded-lg border border-light-border bg-light-surface aspect-[4/3] dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]"
                parallaxAmount={18}
                delay={0.18}
                eager
              />

              <ArchReveal delay={0.12} className="flex flex-col gap-md">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {lang === 'fa' ? 'در این جلسه چه می‌گذرد؟' : 'What to Expect'}
                </h2>
                <ol className="divide-y divide-light-border border-t border-b border-light-border">
                  {sessionSteps.map((step) => (
                    <li key={step.num} className="py-md flex items-baseline gap-md">
                      <span className="font-label text-label-lg text-bronze tabular-nums shrink-0">
                        {step.num}
                      </span>
                      <span className="font-body text-body-md text-light-on-surface">
                        {step.text}
                      </span>
                    </li>
                  ))}
                </ol>
              </ArchReveal>

              <ArchReveal delay={0.18} className="flex flex-col gap-sm pt-md border-t border-light-border">
                <h2 className="font-headline text-title-md text-light-on-surface">
                  {lang === 'fa' ? 'ارتباط مستقیم با دفتر مرکزی' : 'Direct Studio Contact'}
                </h2>
                <p className="font-body text-body-md text-light-muted">
                  {STUDIO_UI.footer.address[lang]}
                </p>
                <p className="font-body text-body-md text-light-on-surface tabular-nums" dir={lang === 'en' ? 'ltr' : undefined}>
                  {lang === 'fa' ? `تلفن: ${STUDIO_UI.footer.phone.fa}` : `Phone: ${STUDIO_UI.footer.phone.en}`}
                </p>
                <p className="font-body text-body-md text-light-on-surface">
                  {lang === 'fa' ? `ایمیل: ${STUDIO_UI.footer.email}` : `Email: ${STUDIO_UI.footer.email}`}
                </p>
                <p className="font-body text-label-sm text-light-muted tabular-nums">
                  {lang === 'fa'
                    ? 'ساعات کاری: شنبه تا چهارشنبه · ۹:۰۰ تا ۱۸:۰۰'
                    : 'Office Hours: Sat – Wed · 09:00 – 18:00'}
                </p>
                <p className="font-label text-label-sm text-bronze tabular-nums pt-xs">
                  {lang === 'fa'
                    ? 'میانگین زمان پاسخ‌گویی: کمتر از ۲۴ ساعت کاری'
                    : 'Average response time: under 24 business hours'}
                </p>
              </ArchReveal>
            </aside>
          </div>
        </div>
      </section>

      {/* 3. Quick Confirmation Reference Note */}
      <section
        aria-label={lang === 'fa' ? 'روند پیگیری پس از ثبت فرم' : 'Follow-up note'}
        className="bg-light-canvas pb-2xl"
      >
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl">
          <ArchReveal className="bg-light-surface border border-light-border rounded-lg px-lg py-md flex items-center gap-md">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0" aria-hidden="true" />
            <p className="font-body text-body-md text-light-on-surface tabular-nums text-pretty">
              {lang === 'fa'
                ? 'پس از ثبت فرم، یک کد پیگیری اختصاصی (نمونه: SRG-1404-084) نمایش داده می‌شود و فایل معرفی کوتاه پروژه‌های سارنگ برای ایمیل شما ارسال می‌گردد.'
                : 'Immediately after submission, a unique reference code (e.g. SRG-1404-084) is displayed and a concise Sareng portfolio dossier is prepared for your email.'}
            </p>
          </ArchReveal>
        </div>
      </section>

      {/* 4. FAQ Accordion */}
      <section
        aria-label={lang === 'fa' ? 'سوالات متداول پیش از مشاوره' : 'Frequently asked questions'}
        className="bg-light-surface border-t border-b border-light-border py-2xl lg:py-3xl"
      >
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-xl">
          <ArchReveal>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              {lang === 'fa' ? 'سوالات متداول پیش از مشاوره' : 'Frequently Asked Questions'}
            </h2>
          </ArchReveal>

          <div className="divide-y divide-light-border border-t border-b border-light-border">
            {FAQS.map((faq) => {
              const expanded = openFaqId === faq.id;
              return (
                <div key={faq.id} className="py-lg">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setOpenFaqId(expanded ? '' : faq.id)}
                    className="w-full flex items-center justify-between gap-md text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze rounded-sm"
                  >
                    <span className="font-headline text-title-md text-light-on-surface">
                      {faq.question[lang]}
                    </span>
                    <motion.span
                      animate={{ rotate: expanded ? 180 : 0 }}
                      transition={{ duration: 0.3, ease: ARCH_EASE }}
                      className="text-light-on-surface shrink-0"
                    >
                      {expanded ? (
                        <Minus className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <Plus className="w-5 h-5" aria-hidden="true" />
                      )}
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.div
                        key="answer"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.36, ease: ARCH_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="pt-sm max-w-prose">
                          <p className="font-body text-body-md text-light-muted text-pretty">
                            {faq.answer[lang]}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
