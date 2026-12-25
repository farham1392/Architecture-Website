import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import {
  DISCIPLINES,
  IMAGES,
  MATERIAL_SWATCHES,
  PROCESS_STEPS,
  PROJECTS,
  STUDIO_UI,
  type Lang,
  type ProjectCategory,
  type ProjectItem,
  type Route,
} from '../data/sarengData';
import { SafeImage } from '../components/SafeImage';
import { ProjectLightbox } from '../components/ProjectLightbox';
import {
  ARCH_EASE,
  ArchReveal,
  CurtainFrame,
  HairlineRule,
} from '../components/MotionPrimitives';

interface ServicesPageProps {
  lang: Lang;
  onNavigate: (route: Route) => void;
}

export function ServicesPage({ lang, onNavigate }: ServicesPageProps) {
  const [expandedId, setExpandedId] = useState<string>('architecture');
  const [filter, setFilter] = useState<ProjectCategory>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const filterOptions: { id: ProjectCategory; label: string }[] =
    lang === 'fa'
      ? [
          { id: 'all', label: 'همه پروژه‌ها' },
          { id: 'residential', label: 'مسکونی' },
          { id: 'villa', label: 'ویلایی' },
          { id: 'commercial', label: 'اداری و تجاری' },
          { id: 'renovation', label: 'بازسازی' },
        ]
      : [
          { id: 'all', label: 'All Projects' },
          { id: 'residential', label: 'Residential' },
          { id: 'villa', label: 'Villa' },
          { id: 'commercial', label: 'Commercial' },
          { id: 'renovation', label: 'Renovation' },
        ];

  const filteredProjects =
    filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  const models = [
    {
      id: 'design-only',
      title: lang === 'fa' ? 'همکاری طراحی (Design Only)' : 'Design Only',
      subtitle:
        lang === 'fa'
          ? 'مناسب کارفرمایانی که تیم یا پیمانکار اجرایی اختصاصی دارند.'
          : 'Ideal for clients working with an independent contractor or internal build team.',
      points:
        lang === 'fa'
          ? [
              'طراحی کامل معماری، سازه و تأسیسات',
              'تهیه دفترچه جزئیات اجرایی و متریال',
              'نظارت عالیه دوره‌ای بر مطابقت طرح و اجرا',
            ]
          : [
              'Complete architectural, structural & MEP documentation',
              'Detailed execution drawings & material schedule',
              'Periodic artistic supervision for design fidelity',
            ],
      cta: lang === 'fa' ? 'مشاوره برای طراحی' : 'Inquire for Design',
      primary: false,
    },
    {
      id: 'design-build',
      title: lang === 'fa' ? 'طراحی و اجرای یکپارچه (Design-Build)' : 'Integrated Design-Build',
      subtitle:
        lang === 'fa'
          ? 'سپردن مسئولیت کامل پروژه از ایده اولیه تا تحویل کلید به یک تیم واحد.'
          : 'Single-point accountability from early feasibility and concept through turnkey handover.',
      points:
        lang === 'fa'
          ? [
              'کاهش ریسک تداخل بین طراح و مجری',
              'شفافیت کامل هزینه‌ها و خرید مستقیم مصالح',
              'تعهد به جدول زمان‌بندی و گارانتی اجرایی',
            ]
          : [
              'Eliminates coordination gaps between architect and builder',
              'Open-book cost reporting & direct quarry sourcing',
              'Committed master schedule with execution warranty',
            ],
      cta: lang === 'fa' ? 'مشاوره برای طراحی و اجرا' : 'Inquire for Design-Build',
      primary: true,
    },
  ];

  return (
    <>
      {/* 1. Editorial Page Hero (Split Introduction) */}
      <section id="hero" className="bg-light-canvas ambient-gold-hero py-2xl lg:py-3xl transition-colors duration-300">
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-lg lg:gap-xl">
            <div className="lg:col-span-6 flex flex-col justify-between gap-xl py-sm">
              <div className="flex flex-col gap-md">
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.05, ease: ARCH_EASE }}
                  className="font-label text-label-sm text-bronze"
                >
                  {lang === 'fa'
                    ? 'خدمات تخصصی · از امکان‌سنجی تا تحویل کلید'
                    : 'Core Services · From Feasibility to Turnkey Handover'}
                </motion.p>
                <motion.h1
                  initial={{ opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, delay: 0.14, ease: ARCH_EASE }}
                  className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance"
                >
                  {lang === 'fa'
                    ? 'راه‌حل یکپارچه طراحی معماری و ساخت‌وساز'
                    : 'Integrated architectural design and construction delivery'}
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.85, delay: 0.24, ease: ARCH_EASE }}
                  className="font-body text-body-lg text-light-muted max-w-prose text-pretty"
                >
                  {lang === 'fa'
                    ? 'ما تمام مراحل شکل‌گیری یک بنا — از تحلیل زمین و خلق کانسپت تا محاسبات سازه، مدیریت ساخت و معماری داخلی — را با یک تیم هماهنگ و استاندارد اجرایی واحد پیش می‌بریم.'
                    : 'We guide every phase of a building’s life — site analysis, concept design, structural engineering, site construction, and interiors — through one coordinated team and unified craft standard.'}
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.34, ease: ARCH_EASE }}
                className="pt-sm"
              >
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onNavigate('consultation')}
                  className="inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-bronze-hover transition-all duration-200 px-lg py-3 rounded-md whitespace-nowrap font-label text-label-lg shadow-sm dark:shadow-[0_12px_28px_-10px_rgba(200,162,82,0.38)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze focus-visible:ring-offset-2 focus-visible:ring-offset-light-canvas"
                >
                  {lang === 'fa' ? 'درخواست برآورد پروژه' : 'Request Project Estimate'}
                </motion.button>
              </motion.div>
            </div>

            <div className="lg:col-span-6">
              <CurtainFrame
                src={IMAGES.servicesHero}
                alt={
                  lang === 'fa'
                    ? 'نقشه‌های معماری، نمونه سنگ تراورتن، کولیس برنجی و ماکت چوبی روی میز طراحی آفتاب‌گیر'
                    : 'Architectural drawings, travertine sample, brass calipers, and timber model on a sunlit drafting table'
                }
                containerClassName="w-full h-full min-h-[380px] rounded-lg border border-light-border bg-light-surface dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]"
                parallaxAmount={28}
                delay={0.14}
                eager
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Core Disciplines (Smooth Expandable Accordion) */}
      <section
        aria-label={lang === 'fa' ? 'حوزه‌های تخصصی خدمات' : 'Core disciplines'}
        className="bg-light-canvas border-t border-light-border py-2xl lg:py-3xl"
      >
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-xl">
          <ArchReveal>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              {lang === 'fa' ? 'حوزه‌های تخصصی خدمات' : 'Core Disciplines'}
            </h2>
          </ArchReveal>

          <div className="divide-y divide-light-border border-t border-b border-light-border">
            {DISCIPLINES.map((disc) => {
              const isOpen = expandedId === disc.id;
              return (
                <div key={disc.id} className={isOpen ? 'py-xl' : 'py-lg'}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedId(isOpen ? '' : disc.id)}
                    className="w-full grid grid-cols-12 items-center gap-md text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze rounded-sm"
                  >
                    <span className="col-span-2 md:col-span-1 font-label text-label-lg text-bronze tabular-nums">
                      {disc.num[lang]}
                    </span>
                    <h3
                      className={`transition-all duration-300 ${
                        isOpen
                          ? 'col-span-8 md:col-span-10 font-headline text-headline-md'
                          : 'col-span-8 md:col-span-4 font-headline text-title-md'
                      } text-light-on-surface`}
                    >
                      {disc.title[lang]}
                    </h3>
                    {!isOpen && (
                      <p className="hidden md:block md:col-span-6 font-body text-body-md text-light-muted tabular-nums text-pretty">
                        {disc.summary[lang]} · {disc.duration[lang]}
                      </p>
                    )}
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.3, ease: ARCH_EASE }}
                      className="col-span-2 md:col-span-1 flex justify-end text-light-on-surface"
                    >
                      {isOpen ? (
                        <Minus className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <Plus className="w-5 h-5" aria-hidden="true" />
                      )}
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="panel"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.42, ease: ARCH_EASE }}
                        className="overflow-hidden"
                      >
                        <div
                          className={`pt-lg grid grid-cols-1 gap-xl items-start ${
                            disc.image ? 'lg:grid-cols-12' : ''
                          }`}
                        >
                          <div className={`${disc.image ? 'lg:col-span-7' : 'max-w-[48rem]'} flex flex-col gap-lg`}>
                            <p className="font-body text-body-lg text-light-muted max-w-prose text-pretty">
                              {disc.collapsedSummary[lang]}
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-lg pt-md border-t border-light-border">
                              <div className="flex flex-col gap-xs">
                                <span className="font-label text-label-sm text-light-muted">
                                  {disc.deliverablesLabel[lang]}
                                </span>
                                <p className="font-body text-body-md text-light-on-surface text-pretty">
                                  {disc.deliverables[lang]}
                                </p>
                              </div>
                              <div className="flex flex-col gap-xs">
                                <span className="font-label text-label-sm text-light-muted">
                                  {disc.durationLabel[lang]}
                                </span>
                                <p className="font-body text-body-md text-light-on-surface tabular-nums">
                                  {disc.duration[lang]}
                                </p>
                              </div>
                            </div>
                          </div>

                          {disc.image && (
                            <div className="lg:col-span-5">
                              <div className="overflow-hidden rounded-lg border border-light-border bg-light-surface aspect-[16/9]">
                                <SafeImage
                                  src={disc.image}
                                  alt={disc.imageAlt?.[lang] ?? disc.title[lang]}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            </div>
                          )}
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

      {/* 3. Design-Build Process */}
      <section
        aria-label={lang === 'fa' ? 'فرآیند همکاری در سارنگ' : 'Design-build process'}
        className="bg-light-surface border-t border-b border-light-border py-2xl lg:py-3xl"
      >
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-xl">
          <ArchReveal>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              {lang === 'fa' ? 'فرآیند همکاری در سارنگ' : 'Our Design-Build Process'}
            </h2>
          </ArchReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-xl">
            {PROCESS_STEPS.map((step, idx) => (
              <div key={step.title.en} className="flex flex-col gap-sm">
                <HairlineRule lang={lang} delay={idx * 0.1} />
                <ArchReveal delay={idx * 0.1 + 0.08} className="pt-md flex flex-col gap-sm">
                  <span className="font-label text-label-lg text-bronze tabular-nums">
                    {step.title[lang]}
                  </span>
                  <p className="font-body text-body-md text-light-muted text-pretty">
                    {step.description[lang]}
                  </p>
                </ArchReveal>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Materiality & Craft Library (Deep Obsidian Band) */}
      <section
        aria-label={lang === 'fa' ? 'زبان متریال در پروژه‌های ما' : 'Material library'}
        className="bg-dark-canvas ambient-gold-band text-dark-on-surface border-t border-b border-dark-border py-2xl lg:py-3xl"
      >
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-xl">
          <ArchReveal className="flex flex-col gap-xs">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface">
              {lang === 'fa' ? 'زبان متریال در پروژه‌های ما' : 'Our Material Palette'}
            </h2>
            <p className="font-body text-body-lg text-dark-muted max-w-prose">
              {lang === 'fa'
                ? 'انتخاب متریال برای ما تصمیم تزیینی نیست؛ بخشی از سازه و طول عمر بناست.'
                : 'Material selection is never decorative — it defines the structure, atmosphere, and longevity of a building.'}
            </p>
          </ArchReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-lg">
            {MATERIAL_SWATCHES.map((swatch, idx) => (
              <ArchReveal key={swatch.id} delay={idx * 0.08} className="group flex flex-col gap-sm">
                <div
                  role="img"
                  aria-label={swatch.alt[lang]}
                  className={`relative overflow-hidden rounded-lg border border-dark-border group-hover:border-bronze/60 aspect-[4/3] transition-all duration-500 ease-out group-hover:-translate-y-1 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.65)] ${swatch.surfaceClass}`}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-white/10" />
                  <div className="absolute inset-x-sm bottom-sm flex items-center justify-between gap-xs">
                    <span className="font-label text-label-sm text-white/95 drop-shadow-sm">
                      {swatch.specLabel[lang]}
                    </span>
                  </div>
                </div>
                <h3 className="font-headline text-title-md text-dark-on-surface pt-xs">
                  {swatch.title[lang]}
                </h3>
                <p className="font-label text-label-sm text-dark-muted">{swatch.usage[lang]}</p>
              </ArchReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Projects by Service & Category (Animated Filter Gallery) */}
      <section id="gallery" className="bg-light-canvas py-2xl lg:py-3xl">
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-lg pb-lg border-b border-light-border">
            <ArchReveal>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                {lang === 'fa' ? 'نمونه‌پروژه‌های اجراشده' : 'Completed Works'}
              </h2>
            </ArchReveal>

            <div
              className="flex flex-wrap gap-xs"
              role="group"
              aria-label={lang === 'fa' ? 'فیلتر دسته‌بندی پروژه‌ها' : 'Filter projects by category'}
            >
              {filterOptions.map((opt) => {
                const active = filter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFilter(opt.id)}
                    aria-pressed={active}
                    className={`relative px-md py-2 rounded-md font-label text-label-lg whitespace-nowrap transition-colors duration-200 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze ${
                      active
                        ? 'text-light-on-primary border-bronze'
                        : 'bg-light-canvas text-light-on-surface border-light-border hover:border-bronze/70 hover:text-bronze'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="projectFilterActive"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 bg-bronze rounded-[5px]"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-lg gap-y-xl"
          >
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project) => (
                <motion.button
                  layout
                  key={project.id}
                  type="button"
                  initial={{ opacity: 0, scale: 0.94, y: 18 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.45, ease: ARCH_EASE }}
                  onClick={() => setSelectedProject(project)}
                  className="group text-start flex flex-col gap-sm transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze focus-visible:ring-offset-2 focus-visible:ring-offset-light-canvas rounded-lg"
                >
                  <div className="w-full overflow-hidden rounded-lg border border-light-border group-hover:border-bronze/60 transition-colors duration-300 bg-light-surface aspect-[4/3] dark:shadow-[0_18px_40px_-18px_rgba(0,0,0,0.72)]">
                    <SafeImage
                      src={project.image}
                      alt={project.alt[lang]}
                      fallbackLabel={project.title[lang]}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <span className="font-label text-label-sm text-light-muted tabular-nums pt-xs">
                    {project.meta[lang]}
                  </span>
                  <h3 className="font-headline text-title-md text-light-on-surface group-hover:text-bronze transition-colors duration-200">
                    {project.title[lang]}
                  </h3>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* 6. Collaboration Models */}
      <section
        aria-label={lang === 'fa' ? 'مدل‌های همکاری' : 'Collaboration models'}
        className="bg-light-canvas border-t border-light-border py-2xl lg:py-3xl"
      >
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-xl">
          <ArchReveal>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              {lang === 'fa' ? 'مدل‌های همکاری' : 'Collaboration Models'}
            </h2>
          </ArchReveal>

          <div
            className={`grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-light-border border-t border-b border-light-border ${
              lang === 'fa' ? 'md:divide-x-reverse' : ''
            }`}
          >
            {models.map((model, idx) => (
              <ArchReveal
                key={model.id}
                delay={idx * 0.1}
                className={`py-xl flex flex-col justify-between gap-lg ${
                  idx === 0
                    ? lang === 'fa'
                      ? 'md:pl-xl'
                      : 'md:pr-xl'
                    : lang === 'fa'
                    ? 'md:pr-xl'
                    : 'md:pl-xl'
                }`}
              >
                <div className="flex flex-col gap-md">
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    {model.title}
                  </h3>
                  <p className="font-body text-body-md text-light-muted text-pretty">
                    {model.subtitle}
                  </p>
                  <ul className="divide-y divide-light-border border-t border-b border-light-border">
                    {model.points.map((pt) => (
                      <li key={pt} className="py-sm font-body text-body-md text-light-on-surface">
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <motion.button
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onNavigate('consultation')}
                    className={`inline-flex items-center justify-center transition-all duration-200 px-lg py-3 rounded-md whitespace-nowrap font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze ${
                      model.primary
                        ? 'bg-light-primary text-light-on-primary hover:bg-bronze-hover shadow-sm dark:shadow-[0_12px_28px_-10px_rgba(200,162,82,0.38)]'
                        : 'border border-light-border text-light-on-surface hover:border-bronze hover:text-bronze'
                    }`}
                  >
                    {model.cta}
                  </motion.button>
                </div>
              </ArchReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Conversion CTA Band */}
      <section className="bg-light-surface ambient-gold-band border-t border-light-border py-2xl lg:py-3xl transition-colors duration-300">
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl">
          <ArchReveal className="grid grid-cols-1 lg:grid-cols-12 items-center gap-xl">
            <div className="lg:col-span-8 flex flex-col gap-md">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                {lang === 'fa'
                  ? 'نیاز به برآورد اولیه زمان و هزینه پروژه دارید؟'
                  : 'Looking for an initial schedule and budget estimate?'}
              </h2>
              <p className="font-body text-body-lg text-light-muted max-w-prose text-pretty">
                {lang === 'fa'
                  ? 'مشخصات زمین یا ملک خود را ارسال کنید تا در یک جلسه ۴۵ دقیقه‌ای رایگان، مناسب‌ترین مسیر طراحی و اجرا را پیشنهاد دهیم.'
                  : 'Share your site or renovation details and we will outline the best design-build path during a complimentary 45-minute consultation.'}
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-md">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('consultation')}
                className="inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-bronze-hover transition-all duration-200 px-lg py-3 rounded-md whitespace-nowrap font-label text-label-lg shadow-sm dark:shadow-[0_12px_28px_-10px_rgba(200,162,82,0.38)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface"
              >
                {lang === 'fa' ? 'رزرو جلسه مشاوره' : 'Book a Consultation'}
              </motion.button>
              <p className="font-label text-label-sm text-light-muted tabular-nums" dir={lang === 'en' ? 'ltr' : undefined}>
                {STUDIO_UI.footer.phone[lang]} · {STUDIO_UI.footer.email}
              </p>
            </div>
          </ArchReveal>
        </div>
      </section>

      <ProjectLightbox
        project={selectedProject}
        lang={lang}
        onClose={() => setSelectedProject(null)}
        onInquire={() => onNavigate('consultation')}
      />
    </>
  );
}
